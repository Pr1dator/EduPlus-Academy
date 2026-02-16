import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                class: true,
                taughtClasses: true,
            },
        });

        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        // Remove password from response
        const { password, ...userWithoutPassword } = user;

        res.status(200).json({
            status: 'success',
            data: userWithoutPassword,
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch profile' });
    }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { fullName, email, classId, taughtClassIds } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                fullName,
                email,
                classId: classId ? parseInt(classId) : undefined,
                taughtClasses: taughtClassIds ? {
                    set: taughtClassIds.map((id: number) => ({ id: parseInt(id.toString()) }))
                } : undefined,
            },
            include: {
                class: true,
                taughtClasses: true,
            },
        });

        // Remove password from response
        const { password, ...userWithoutPassword } = updatedUser;

        res.status(200).json({
            status: 'success',
            message: 'Profile updated successfully',
            data: userWithoutPassword,
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update profile' });
    }
};

export const searchUsers = async (req: Request, res: Response) => {
    try {
        const { query } = req.query;
        if (!query) return res.status(200).json({ status: 'success', data: [] });

        const users = await prisma.user.findMany({
            where: {
                OR: [
                    { fullName: { contains: query as string, mode: 'insensitive' } },
                    { email: { contains: query as string, mode: 'insensitive' } },
                ],
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
            },
            take: 10,
        });

        res.status(200).json({ status: 'success', data: users });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to search users' });
    }
};
