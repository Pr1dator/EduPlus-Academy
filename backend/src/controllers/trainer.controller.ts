import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;

        if (!trainerId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        // 1. Get total students enrolled in this trainer's courses
        const studentEnrollments = await prisma.enrollment.findMany({
            where: {
                course: {
                    authorId: trainerId
                }
            },
            select: {
                userId: true
            }
        });

        const uniqueStudentCount = new Set(studentEnrollments.map(e => e.userId)).size;

        // 2. Get active (published) courses
        const activeCoursesCount = await prisma.course.count({
            where: {
                authorId: trainerId,
                published: true
            }
        });

        // 3. Get recent courses (last 3)
        const recentCourses = await prisma.course.findMany({
            where: {
                authorId: trainerId
            },
            orderBy: {
                updatedAt: 'desc'
            },
            take: 3,
            select: {
                id: true,
                title: true,
                thumbnailUrl: true,
                category: true,
                language: true,
                updatedAt: true,
                students: {
                    select: {
                        id: true
                    }
                }
            }
        });

        // 4. Placeholder for Revenue (Simple calculation based on enrollments for now)
        // In a real app, this would query a 'Payments' or 'Transactions' table.
        const totalRevenue = studentEnrollments.length * 150; // Mock calculation: 150 DT per enrollment

        return res.status(200).json({
            status: 'success',
            data: {
                studentCount: uniqueStudentCount,
                activeCoursesCount,
                recentCourses: recentCourses.map(course => ({
                    id: course.id,
                    title: course.title,
                    thumbnailUrl: course.thumbnailUrl,
                    category: course.category,
                    language: course.language,
                    studentCount: course.students.length,
                    updatedAt: course.updatedAt
                })),
                totalRevenue: `${totalRevenue.toLocaleString()} DT`
            }
        });

    } catch (error) {
        console.error('Error fetching trainer stats:', error);
        return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};
