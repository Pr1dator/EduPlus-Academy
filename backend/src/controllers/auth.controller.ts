import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, fullName, role, academicLevel, customClassName, selectedPacks, phone, address } = req.body;

        // Check user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({ status: 'error', message: 'L\'utilisateur existe déjà' });
        }

        // Handle Dynamic Class Creation
        let classId = null;
        if (customClassName) {
            const existingClass = await prisma.class.findUnique({
                where: { name: customClassName }
            });

            if (existingClass) {
                classId = existingClass.id;
            } else {
                // Create new class dynamically
                const newClass = await prisma.class.create({
                    data: {
                        name: customClassName,
                        level: academicLevel || 'BAC',
                        specialty: 'GENERAL'
                    }
                });
                classId = newClass.id;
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

        // Create user with subscriptions and class
        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                phone,
                address: address || null,
                role: (role || 'STUDENT') as any,
                academicLevel: (academicLevel || undefined) as any,
                classId: classId,
                subscriptions: role === 'STUDENT' && subscriptionData.length > 0 ? {
                    create: subscriptionData
                } : undefined
            } as any, // Cast to any to bypass potential type issues with Prisma generated types
            include: {
                subscriptions: {
                    include: {
                        pack: true
                    }
                }
            }
        });

        // Generate JWT
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '24h' }
        );

        res.status(201).json({
            status: 'success',
            message: 'User created successfully',
            data: {
                user: {
                    id: newUser.id,
                    email: newUser.email,
                    fullName: newUser.fullName,
                    role: newUser.role,
                    isVerified: newUser.isVerified,
                    isPaymentVerified: newUser.isPaymentVerified,
                },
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
            { userId: user.id, email: user.email, role: user.role, classId: user.classId },
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                    classId: user.classId,
                    isVerified: user.isVerified,
                    isPaymentVerified: user.isPaymentVerified,
                },
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: 'error', message: 'Login failed' });
    }
};
