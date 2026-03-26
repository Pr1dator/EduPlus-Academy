import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId ? parseInt(req.user.userId.toString()) : null;
        console.log('📊 Fetching stats for trainer:', trainerId, 'Role:', req.user?.role);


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

        // 5. Get live sessions count for this trainer
        const liveSessionsCount = await prisma.liveSession.count({
            where: { trainerId }
        });

        return res.status(200).json({
            status: 'success',
            data: {
                studentCount: uniqueStudentCount,
                activeCoursesCount,
                liveSessionsCount,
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

export const getTrainerCourseContext = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;

        if (!trainerId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        console.log('🔍 Fetching contexts for trainer:', trainerId);

        const specializations = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: {
                groups: {
                    include: { level: true }
                }
            }
        });

        console.log('📚 Found specializations:', specializations.length, specializations);

        const missions: any[] = [];

        for (const spec of specializations) {
            console.log(`🎯 Processing spec:`, { subject: spec.subject, language: spec.language, groupsCount: spec.groups.length });

            if (spec.subject && spec.groups.length > 0) {
                console.log('📖 Creating academic mission for:', spec.subject);
                // Academic Consolidation: Group by Level for Master Cards
                const distinctLevels = Array.from(new Set(spec.groups.map(g => g.levelId)));
                for (const levelId of distinctLevels) {
                    const level = spec.groups.find(g => g.levelId === levelId)!.level;

                    missions.push({
                        id: `master-acad-${levelId}-${spec.subject}`,
                        type: 'ACADEMIC',
                        title: `${level.name} - ${spec.subject}`,
                        progress: 0,
                        context: {
                            levelId: levelId,
                            className: level.name,
                            subject: spec.subject,
                            groups: spec.groups.filter(g => g.levelId === levelId).map(g => ({
                                id: g.id,
                                name: g.name
                            }))
                        }
                    });
                }
            } else if (spec.language) {
                console.log('🌐 Creating language mission for:', spec.language);
                // Language Mission - always create, even if no courses exist yet
                const languageCourses = await prisma.course.findMany({
                    where: {
                        authorId: trainerId,
                        language: spec.language,
                        languageLevel: spec.languageLevel || undefined
                    },
                    include: {
                        modules: {
                            include: { lessons: true }
                        }
                    }
                });

                let totalLessons = 0;
                let publishedLessons = 0;

                languageCourses.forEach(c => {
                    c.modules.forEach(m => {
                        totalLessons += m.lessons.length;
                        if (c.published) {
                            publishedLessons += m.lessons.length;
                        }
                    });
                });

                missions.push({
                    id: `master-lang-${spec.language}-${spec.languageLevel}`,
                    type: 'LANGUAGE',
                    title: `${spec.language} - ${spec.languageLevel || 'Tous niveaux'}`,
                    progress: totalLessons > 0 ? Math.round((publishedLessons / totalLessons) * 100) : 0,
                    context: {
                        language: spec.language,
                        level: spec.languageLevel,
                        groups: []
                    }
                });
            }
        }

        console.log('🚀 Final missions count:', missions.length, missions);

        return res.status(200).json({
            status: 'success',
            data: { missions }
        });
    } catch (error) {
        console.error('Error fetching trainer context:', error);
        return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};
