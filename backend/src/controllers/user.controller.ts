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
        const { fullName, email, classId } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                fullName,
                email,
                classId: classId ? parseInt(classId) : undefined,
            },
            include: {
                class: true,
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
