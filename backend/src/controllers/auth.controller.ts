import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getAvailableGroup } from '../lib/groupAssignment';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
}

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, fullName, role, levelId, selectedPacks, phone, address, studentGoal } = req.body;

        // Check user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({ status: 'error', message: 'L\'utilisateur existe déjà' });
        }

        // Auto-assign student to one group per academic pack
        let assignedGroupIds: number[] = [];
        if (role === 'STUDENT' && levelId && studentGoal !== 'LANGUAGES' && selectedPacks?.length > 0) {
            const parsedLevelId = parseInt(levelId);
            for (const selection of selectedPacks) {
                const packIdNum = parseInt(selection.packId);
                const pack = await prisma.pack.findUnique({ where: { id: packIdNum } });
                if (pack && pack.category !== 'Language') {
                    const group = await getAvailableGroup(parsedLevelId, packIdNum);
                    assignedGroupIds.push(group.id);
                }
            }
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Process Subscriptions
        const subscriptionData = (selectedPacks || []).map((selection: any) => {
            const basePrice = 150;
            const price = selection.type === 'INDIVIDUAL' ? basePrice * 4 : basePrice;
            return {
                packId: parseInt(selection.packId),
                type: (selection.type || 'GROUP') as any, // Cast to any to satisfy Prisma enum
                price,
                status: 'PENDING'
            };
        });

        // Create user with subscriptions and assigned group
        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                phone,
                address: address || null,
                role: (role || 'STUDENT') as any,
                studentGoal: studentGoal || 'ACADEMIC',
                selectedLevelId: (role === 'STUDENT' && levelId) ? parseInt(levelId) : null,
                groups: assignedGroupIds.length > 0 ? {
                    connect: assignedGroupIds.map(id => ({ id }))
                } : undefined,
                subscriptions: role === 'STUDENT' && subscriptionData.length > 0 ? {
                    create: subscriptionData
                } : undefined
            } as any,
            include: {
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                testResults: true,
                groups: {
                    include: { level: true, pack: true }
                }
            }
        });

        // Update currentCount for assigned groups
        for (const groupId of assignedGroupIds) {
            await prisma.group.update({
                where: { id: groupId },
                data: { currentCount: { increment: 1 } }
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Strip password from response
        const { password: _pw, ...userWithoutPassword } = newUser as Record<string, unknown>;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (newUser.role === 'STUDENT' && newUser.groups && newUser.groups.length > 0) {
            const primaryGroup = newUser.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(201).json({
            status: 'success',
            message: 'User created successfully',
            data: {
                user: userJson,
                token,
            },
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ status: 'error', message: 'Registration failed' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                testResults: true,
                groups: {
                    include: { level: true, pack: true }
                },
                specializations: {
                    include: { groups: { include: { pack: true } } }
                }
            }
        });

        if (!user) {
            return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ status: 'error', message: 'Incorrect password' });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Strip password from response
        const { password: _pw, ...userWithoutPassword } = user as Record<string, unknown>;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (user.role === 'STUDENT' && user.groups && user.groups.length > 0) {
            const primaryGroup = user.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                user: userJson,
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: 'error', message: 'Login failed' });
    }
};
