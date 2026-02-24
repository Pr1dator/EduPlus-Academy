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
            prisma.class.count(),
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
