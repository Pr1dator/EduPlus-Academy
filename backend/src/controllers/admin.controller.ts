import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // Run queries in parallel for efficiency
        const [
            studentCount,
            trainerCount,
            courseCount,
            classCount,
            revenueData
        ] = await Promise.all([
            prisma.user.count({ where: { role: 'STUDENT' } }),
            prisma.user.count({ where: { role: 'TRAINER' } }),
            prisma.course.count({ where: { published: true } }),
            prisma.level.count(),
            prisma.userSubscription.aggregate({
                where: { status: 'ACTIVE' },
                _sum: { price: true }
            })
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                students: studentCount,
                trainers: trainerCount,
                courses: courseCount,
                classes: classCount,
                revenue: revenueData._sum.price || 0,
                // Placeholder trends for now as we don't have historical data snapshots yet
                trends: {
                    students: '+12%',
                    trainers: '+5%',
                    courses: '+3%',
                    revenue: '+22%'
                }
            }
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch administrative statistics' });
    }
};

export const advancedUpdateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { fullName, email, role, isVerified, groupIds, specializations } = req.body;
        const userId = parseInt(id as string);

        await prisma.$transaction(async (tx) => {
            // 1. Basic User Updates
            await tx.user.update({
                where: { id: userId },
                data: {
                    fullName,
                    email,
                    role: role as any,
                    isVerified,
                    // Handle groups (mainly for students or global assignment)
                    groups: groupIds ? {
                        set: groupIds.map((gid: number) => ({ id: gid }))
                    } : undefined
                }
            });

            // 2. Specialized Logic for Trainers
            if (role === 'TRAINER' && specializations) {
                // Delete existing specializations to sync
                await tx.trainerSpecialization.deleteMany({
                    where: { trainerId: userId }
                });

                // Create new ones
                for (const spec of specializations) {
                    await tx.trainerSpecialization.create({
                        data: {
                            trainerId: userId,
                            subject: spec.subject || null,
                            language: spec.language || null,
                            languageLevel: spec.languageLevel || null,
                            groups: spec.groupIds ? {
                                connect: spec.groupIds.map((gid: number) => ({ id: gid }))
                            } : undefined
                        }
                    });
                }
            }
        });

        const updatedUser = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                groups: { include: { level: true } },
                specializations: {
                    include: { groups: { include: { level: true } } }
                }
            }
        });

        res.status(200).json({
            status: 'success',
            message: 'Utilisateur mis à jour avec succès',
            data: updatedUser
        });

    } catch (error) {
        console.error('Advanced update error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la mise à jour avancée' });
    }
};
