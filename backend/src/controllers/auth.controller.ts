import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getgroups } from 'process';

const getAvailableGroup = async (levelId: number) => {
    // Find a group with space
    const groups = await prisma.group.findMany({
        where: { levelId },
        include: { _count: { select: { students: true } } },
        orderBy: { name: 'asc' }
    });

    let group = groups.find(g => g._count.students < g.capacity);

    if (!group) {
        // Create new group (e.g., G{n+1})
        const lastGroup = groups[groups.length - 1];
        const nextNum = lastGroup ? (parseInt(lastGroup.name.replace('G', '')) || groups.length) + 1 : 1;

        group = await prisma.group.create({
            data: {
                name: `G${nextNum}`,
                levelId,
                capacity: 10
            },
            include: { _count: { select: { students: true } } }
        });
    }
    return group;
};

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

        // Handle Group Assignment for Students (skip for language-only students)
        let assignedGroupId = null;
        if (role === 'STUDENT' && levelId && studentGoal !== 'LANGUAGES') {
            const group = await getAvailableGroup(parseInt(levelId));
            assignedGroupId = group.id;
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
                groups: assignedGroupId ? {
                    connect: { id: assignedGroupId }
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
                    include: { level: true }
                }
            }
        });

        // Update currentCount for the group
        if (assignedGroupId) {
            await prisma.group.update({
                where: { id: assignedGroupId },
                data: { currentCount: { increment: 1 } }
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '24h' }
        );

        // Map level data for student response
        const userJson = newUser as any;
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
                    include: { level: true }
                },
                specializations: {
                    include: { groups: true }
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
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '24h' }
        );

        // Map level data for student response
        const userJson = user as any;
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
