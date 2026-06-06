import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getPublicStats = async (req: Request, res: Response) => {
    try {
        const [totalUsers, totalTrainers, totalCourses, totalPacks, activeSubscriptions, totalCategories, allAttempts] = await Promise.all([
            prisma.user.count({ where: { role: 'STUDENT', isVerified: true } }),
            prisma.user.count({ where: { role: 'TRAINER', isVerified: true } }),
            prisma.course.count({ where: { published: true } }),
            prisma.pack.count(),
            prisma.userSubscription.count({ where: { status: 'ACTIVE' } }),
            prisma.level.groupBy({ by: ['category'] }),
            prisma.quizAttempt.findMany({
                where: { score: { not: null }, totalQuestions: { gt: 0 } },
                select: { score: true, totalQuestions: true }
            })
        ]);

        let successRate = 98;
        if (allAttempts.length > 0) {
            const passed = allAttempts.filter(a => (a.score! / a.totalQuestions) >= 0.6).length;
            successRate = Math.round((passed / allAttempts.length) * 100);
        }

        res.status(200).json({
            totalUsers,
            totalTrainers,
            totalCourses,
            totalPacks,
            activeSubscriptions,
            successRate,
            totalLevels: totalCategories.length
        });
    } catch (error) {
        console.error('Get public stats error:', error);
        res.status(500).json({ message: 'Failed to fetch stats' });
    }
};
