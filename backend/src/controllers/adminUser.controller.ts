import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getPublicStats = async (req: Request, res: Response) => {
    try {
        const studentCount = await prisma.user.count({
            where: {
                role: 'STUDENT',
                isVerified: true
            }
        });

        const trainerCount = await prisma.user.count({
            where: {
                role: 'TRAINER'
            }
        });

        const courseCount = await prisma.course.count({
            where: {
                published: true
            }
        });

        res.status(200).json({
            status: 'success',
            data: {
                students: studentCount,
                trainers: trainerCount,
                courses: courseCount
            }
        });
    } catch (error) {
        console.error('Get public stats error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch public stats' });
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
                avatar: true,
                role: true,
                createdAt: true,
                isVerified: true,
                isSuspended: true,
                phone: true,
                studentGoal: true,
                selectedLevelId: true,
                selectedLevel: { select: { id: true, name: true, category: true } },
                groups: {
                    include: { level: true, pack: true }
                },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
                },
                subscriptions: {
                    include: { pack: true }
                },
                testResults: true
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
        const { role, fullName, email, isSuspended, groupIds } = req.body;

        const data: any = { 
            role: role as any, 
            fullName, 
            email,
            isSuspended: isSuspended !== undefined ? isSuspended : undefined
        };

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
                    include: { level: true, pack: true }
                },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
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
        const userId = parseInt(id as string);

        // LiveSession.trainer has no cascade — delete manually before user deletion
        await prisma.liveSession.deleteMany({ where: { trainerId: userId } });

        await prisma.user.delete({ where: { id: userId } });

        res.status(200).json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete user' });
    }
};
