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
                groups: {
                    include: { level: true }
                },
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                specializations: {
                    include: { groups: { include: { level: true } } }
                },
                testResults: true
            },
        });

        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        // Remove password from response
        const { password, ...userWithoutPassword } = user;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (user.role === 'STUDENT' && user.groups && user.groups.length > 0) {
            const primaryGroup = user.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(200).json({
            status: 'success',
            data: userJson,
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch profile' });
    }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { fullName, email, groupIds, avatar, phone, bio } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const data: any = {
            fullName,
            email,
            avatar,
            phone,
            bio,
        };

        if (groupIds) {
            data.groups = {
                set: groupIds.map((id: number) => ({ id: parseInt(id.toString()) }))
            };
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data,
            include: {
                groups: {
                    include: { level: true }
                },
                specializations: {
                    include: { groups: { include: { level: true } } }
                },
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                testResults: true
            },
        });

        // Remove password from response
        const { password, ...userWithoutPassword } = updatedUser;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (updatedUser.role === 'STUDENT' && updatedUser.groups && updatedUser.groups.length > 0) {
            const primaryGroup = updatedUser.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(200).json({
            status: 'success',
            message: 'Profile updated successfully',
            data: userJson,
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

export const changePassword = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { currentPassword, newPassword } = req.body;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return res.status(404).json({ status: 'error', message: 'User not found' });
        }

        const bcrypt = require('bcrypt');
        const match = await bcrypt.compare(currentPassword, user.password);

        if (!match) {
            return res.status(400).json({ status: 'error', message: 'Mot de passe actuel incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });

        res.status(200).json({
            status: 'success',
            message: 'Mot de passe mis à jour avec succès',
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ status: 'error', message: 'Échec du changement de mot de passe' });
    }
};

// Admin functions
export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                createdAt: true,
                isVerified: true,
                phone: true,
                studentGoal: true,
                selectedLevelId: true,
                selectedLevel: { select: { id: true, name: true, category: true } },
                groups: {
                    include: { level: true }
                },
                specializations: {
                    include: { groups: { include: { level: true } } }
                },
                subscriptions: {
                    include: { pack: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json({ status: 'success', data: users });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch users' });
    }
};

export const adminUpdateUser = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { role, fullName, email, groupIds } = req.body;

        const data: any = { role: role as any, fullName, email };

        if (groupIds) {
            data.groups = {
                set: groupIds.map((id: number) => ({ id: parseInt(id.toString()) }))
            };
        }

        const user = await prisma.user.update({
            where: { id: parseInt(id as string) },
            data,
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                groups: {
                    include: { level: true }
                },
                specializations: {
                    include: { groups: { include: { level: true } } }
                }
            }
        });

        res.status(200).json({ status: 'success', data: user });
    } catch (error) {
        console.error('Admin update user error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update user' });
    }
};

export const adminDeleteUser = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.user.delete({
            where: { id: parseInt(id as string) }
        });

        res.status(200).json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete user' });
    }
};
