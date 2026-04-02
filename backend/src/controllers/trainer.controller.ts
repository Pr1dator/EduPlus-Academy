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

        // 4. Real Revenue Calculation from UserSubscriptions
        // Find all groups led by this trainer and get their packIds
        const trainerSpecs = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: { groups: { select: { packId: true } } }
        });

        const uniquePackIds = new Set<number>();
        trainerSpecs.forEach(spec => {
            spec.groups.forEach(group => {
                if (group.packId) {
                    uniquePackIds.add(group.packId);
                }
            });
        });

        const activeSubscriptions = await prisma.userSubscription.findMany({
            where: {
                status: 'ACTIVE',
                packId: { in: Array.from(uniquePackIds) }
            },
            select: { price: true }
        });

        const totalRevenue = activeSubscriptions.reduce((sum, sub) => sum + sub.price, 0);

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

export const getStudentMonitoring = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId ? parseInt(req.user.userId.toString()) : null;
        if (!trainerId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        // 1. Get all courses by this trainer with their modules/lessons for total lesson count
        const trainerCourses = await prisma.course.findMany({
            where: { authorId: trainerId },
            select: {
                id: true,
                title: true,
                modules: {
                    select: {
                        lessons: { select: { id: true } }
                    }
                }
            }
        });

        const courseIds = trainerCourses.map(c => c.id);
        // Build a map of courseId -> total lesson count
        const courseLessonCounts: Record<number, number> = {};
        const allLessonIds: number[] = [];
        trainerCourses.forEach(c => {
            let count = 0;
            c.modules.forEach(m => {
                count += m.lessons.length;
                m.lessons.forEach(l => allLessonIds.push(l.id));
            });
            courseLessonCounts[c.id] = count;
        });

        const totalLessonsAcrossCourses = allLessonIds.length;

        // 2. Get all enrolled students with their user info
        const enrollments = await prisma.enrollment.findMany({
            where: { courseId: { in: courseIds } },
            select: {
                userId: true,
                courseId: true,
                enrolledAt: true,
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        avatar: true,
                        updatedAt: true,
                        groups: {
                            include: { level: true }
                        }
                    }
                }
            }
        });

        // Unique student IDs
        const uniqueStudentIds = [...new Set(enrollments.map(e => e.userId))];

        // 3. Get lesson progress for these students on these lessons
        const lessonProgress = await prisma.lessonProgress.findMany({
            where: {
                userId: { in: uniqueStudentIds },
                lessonId: { in: allLessonIds }
            },
            select: { userId: true, lessonId: true, completedAt: true }
        });

        // Build map: userId -> Set of completed lessonIds
        const progressMap: Record<number, Set<number>> = {};
        const lastActivityMap: Record<number, Date> = {};
        lessonProgress.forEach(lp => {
            if (!progressMap[lp.userId]) progressMap[lp.userId] = new Set();
            progressMap[lp.userId].add(lp.lessonId);
            // Track latest activity
            const d = new Date(lp.completedAt);
            if (!lastActivityMap[lp.userId] || d > lastActivityMap[lp.userId]) {
                lastActivityMap[lp.userId] = d;
            }
        });

        // 4. Get quiz attempts for these students on this trainer's quizzes
        const trainerQuizzes = await prisma.quiz.findMany({
            where: { authorId: trainerId },
            select: { id: true }
        });
        const quizIds = trainerQuizzes.map(q => q.id);

        const quizAttempts = await prisma.quizAttempt.findMany({
            where: {
                userId: { in: uniqueStudentIds },
                quizId: { in: quizIds },
                completedAt: { not: null }
            },
            select: { userId: true, score: true, totalQuestions: true, completedAt: true }
        });

        // Build map: userId -> { totalScore, totalQuestions, count }
        const quizMap: Record<number, { totalScore: number; totalQuestions: number; count: number }> = {};
        quizAttempts.forEach(a => {
            if (!quizMap[a.userId]) quizMap[a.userId] = { totalScore: 0, totalQuestions: 0, count: 0 };
            quizMap[a.userId].totalScore += a.score || 0;
            quizMap[a.userId].totalQuestions += a.totalQuestions;
            quizMap[a.userId].count += 1;
            // Track latest quiz activity
            if (a.completedAt) {
                const d = new Date(a.completedAt);
                if (!lastActivityMap[a.userId] || d > lastActivityMap[a.userId]) {
                    lastActivityMap[a.userId] = d;
                }
            }
        });

        // 5. Build student list
        const studentDataMap: Record<number, any> = {};
        enrollments.forEach(e => {
            if (!studentDataMap[e.userId]) {
                const completedCount = progressMap[e.userId]?.size || 0;
                const progressPct = totalLessonsAcrossCourses > 0
                    ? Math.round((completedCount / totalLessonsAcrossCourses) * 100)
                    : 0;
                const quiz = quizMap[e.userId];
                const avgScore = quiz && quiz.totalQuestions > 0
                    ? Math.round((quiz.totalScore / quiz.totalQuestions) * 100)
                    : null;
                const lastActive = lastActivityMap[e.userId] || new Date(e.enrolledAt);

                // Determine status
                let status = 'Début';
                if (progressPct >= 90) status = 'Presque fini';
                else if (progressPct >= 60) status = 'En avance';
                else if (progressPct >= 20) status = 'Régulier';

                studentDataMap[e.userId] = {
                    id: e.user.id,
                    name: e.user.fullName,
                    email: e.user.email,
                    avatar: e.user.avatar,
                    classInfo: e.user.groups.length > 0 
                        ? e.user.groups.map((g: any) => `${g.level.name} - ${g.name}`).join(', ')
                        : 'Sans classe',
                    progress: progressPct,
                    avgScore,
                    quizCount: quiz?.count || 0,
                    lastActive: lastActive.toISOString(),
                    status,
                };
            }
        });

        const students = Object.values(studentDataMap).sort(
            (a: any, b: any) => b.progress - a.progress
        );

        // 6. Aggregate stats
        const totalStudents = students.length;
        const avgCompletion = totalStudents > 0
            ? Math.round(students.reduce((sum: number, s: any) => sum + s.progress, 0) / totalStudents)
            : 0;

        // Students inactive > 14 days
        const twoWeeksAgo = new Date();
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
        const inactiveCount = students.filter(
            (s: any) => new Date(s.lastActive) < twoWeeksAgo
        ).length;

        // New enrollments this month
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const newEnrollmentsThisMonth = await prisma.enrollment.count({
            where: {
                courseId: { in: courseIds },
                enrolledAt: { gte: startOfMonth }
            }
        });

        return res.status(200).json({
            status: 'success',
            data: {
                students,
                stats: {
                    avgCompletion,
                    newEnrollmentsThisMonth,
                    totalStudents,
                    inactiveCount,
                }
            }
        });
    } catch (error) {
        console.error('Error fetching student monitoring:', error);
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
