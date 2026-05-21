import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { buildStudentCourseFilter } from '../lib/courseFilterUtils';
import { generateRecommendations } from '../lib/aiService';

export const getStudentStats = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // Use shared filter to get student's accessible course criteria
        const { where: courseWhere, hasFilters } = await buildStudentCourseFilter(userId);

        const coursesCount = hasFilters
            ? await prisma.course.count({ where: courseWhere })
            : 0;

        // Get all accessible courses with lesson IDs for progress computation
        const allAccessible = hasFilters
            ? await prisma.course.findMany({
                where: courseWhere,
                include: {
                    author: { select: { fullName: true } },
                    level: { select: { name: true } },
                    _count: { select: { modules: true } },
                    modules: {
                        select: { lessons: { select: { id: true } } }
                    }
                },
                orderBy: { createdAt: 'desc' }
            })
            : [];

        // Get student's lesson progress
        const studentLessonProgress = hasFilters
            ? await prisma.lessonProgress.findMany({
                where: { userId: userId! },
                select: { lessonId: true }
            })
            : [];
        const completedLessonSet = new Set(studentLessonProgress.map(lp => lp.lessonId));

        // Enrich courses with progress, sort in-progress first
        const enrichedAll = allAccessible.map(course => {
            const lessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
            const done = lessonIds.filter(id => completedLessonSet.has(id)).length;
            const { modules, ...rest } = course;
            return {
                ...rest,
                completedLessons: done,
                totalLessonsCount: lessonIds.length,
                progressPercent: lessonIds.length > 0 ? Math.round((done / lessonIds.length) * 100) : 0
            };
        });

        // Sort: in-progress courses first, then by most progress
        enrichedAll.sort((a, b) => {
            if (a.completedLessons > 0 && b.completedLessons === 0) return -1;
            if (a.completedLessons === 0 && b.completedLessons > 0) return 1;
            return b.progressPercent - a.progressPercent;
        });
        const recentCourses = enrichedAll.slice(0, 4);

        // Test results stats
        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });
        const testResultsCount = testResults.length;
        const averageScore = testResults.length > 0
            ? Math.round(testResults.reduce((sum, tr) => sum + (tr.score || 0), 0) / testResults.length)
            : 0;

        // Active subscriptions count
        const activeSubscriptionsCount = await prisma.userSubscription.count({
            where: { userId, status: 'ACTIVE' }
        });

        res.status(200).json({
            status: 'success',
            data: {
                coursesCount,
                testResultsCount,
                averageScore,
                activeSubscriptionsCount,
                recentCourses
            }
        });
    } catch (error) {
        console.error('Get student stats error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch student stats' });
    }
};

export const getStudentProgression = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // 1. Get student's subscriptions
        const subscriptions = await prisma.userSubscription.findMany({
            where: { userId },
            include: { pack: true },
            orderBy: { createdAt: 'desc' }
        });

        const activeSubscriptions = subscriptions.filter(s => s.status === 'ACTIVE');

        // 2. Get student's groups with level/pack info
        const studentGroups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            include: { level: true, pack: true, _count: { select: { students: true } } }
        });

        // 3. Use shared filter
        const { where: courseWhere, hasFilters } = await buildStudentCourseFilter(userId);

        // 4. Get test results
        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });

        // 5. Get all accessible courses with full module/lesson structure
        const courses = hasFilters
            ? await prisma.course.findMany({
                where: courseWhere,
                include: {
                    author: { select: { fullName: true } },
                    level: { select: { name: true, category: true } },
                    pack: { select: { name: true, category: true } },
                    groups: { select: { id: true, name: true } },
                    _count: { select: { modules: true, students: true } },
                    modules: {
                        orderBy: { order: 'asc' },
                        select: {
                            id: true,
                            title: true,
                            order: true,
                            _count: { select: { lessons: true } },
                            lessons: { select: { id: true }, orderBy: { order: 'asc' } }
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            })
            : [];

        // 6. Get enrollments
        const enrollments = await prisma.enrollment.findMany({
            where: { userId },
            select: { courseId: true, enrolledAt: true }
        });
        const enrolledCourseIds = new Set(enrollments.map(e => e.courseId));

        // 6b. Get lesson progress
        const lessonProgress = await prisma.lessonProgress.findMany({
            where: { userId },
            select: { lessonId: true }
        });
        const completedLessonIdSet = new Set(lessonProgress.map(lp => lp.lessonId));

        // 7. Get live sessions from student's groups
        const activePackIds = activeSubscriptions.map(s => s.packId);
        const liveSessions = await prisma.liveSession.findMany({
            where: {
                group: {
                    students: { some: { id: userId } },
                    OR: [
                        { packId: { in: activePackIds } },
                        { packId: null }
                    ]
                }
            },
            include: {
                group: { include: { level: true, pack: true } },
                trainer: { select: { fullName: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        // 8. Compute KPIs
        const totalModules = courses.reduce((sum, c) => sum + c.modules.length, 0);
        const totalLessons = courses.reduce((sum, c) => sum + c.modules.reduce((s, m) => s + m._count.lessons, 0), 0);
        const allAccessibleLessonIds = courses.flatMap(c => c.modules.flatMap(m => m.lessons.map(l => l.id)));
        const completedLessonsCount = allAccessibleLessonIds.filter(id => completedLessonIdSet.has(id)).length;
        const averageScore = testResults.length > 0
            ? Math.round(testResults.reduce((sum, tr) => sum + (tr.score || 0), 0) / testResults.length)
            : 0;

        const liveSessionsTotal = liveSessions.length;
        const liveSessionsEnded = liveSessions.filter(s => s.status === 'ENDED').length;
        const liveSessionsWithRecording = liveSessions.filter(s => s.recordingUrl).length;

        // 9. Enrich courses with enrollment status and progress
        const enrichedCourses = courses.map(course => {
            const courseLessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
            const completedInCourse = courseLessonIds.filter(id => completedLessonIdSet.has(id)).length;
            const totalLessonsInCourse = courseLessonIds.length;
            return {
                ...course,
                isEnrolled: enrolledCourseIds.has(course.id),
                enrolledAt: enrollments.find(e => e.courseId === course.id)?.enrolledAt || null,
                totalLessons: totalLessonsInCourse,
                completedLessons: completedInCourse,
                progressPercent: totalLessonsInCourse > 0 ? Math.round((completedInCourse / totalLessonsInCourse) * 100) : 0
            };
        });

        // 10. Group courses by subject/pack for a structured view
        const coursesBySubject: Record<string, typeof enrichedCourses> = {};
        for (const course of enrichedCourses) {
            const key = course.subject || course.language || course.pack?.name || 'Autre';
            if (!coursesBySubject[key]) coursesBySubject[key] = [];
            coursesBySubject[key].push(course);
        }

        res.status(200).json({
            status: 'success',
            data: {
                kpis: {
                    coursesCount: courses.length,
                    enrolledCount: enrollments.length,
                    totalModules,
                    totalLessons,
                    completedLessonsCount,
                    averageTestScore: averageScore,
                    testResultsCount: testResults.length,
                    activePacksCount: activeSubscriptions.length,
                    liveSessionsTotal,
                    liveSessionsEnded,
                    liveSessionsWithRecording
                },
                courses: enrichedCourses,
                coursesBySubject,
                testResults: testResults.map(tr => ({
                    id: tr.id,
                    language: tr.language,
                    score: tr.score,
                    assignedLevel: tr.assignedLevel,
                    verifiedAt: tr.verifiedAt
                })),
                subscriptions: subscriptions.map(sub => ({
                    id: sub.id,
                    status: sub.status,
                    type: sub.type,
                    price: sub.price,
                    createdAt: sub.createdAt,
                    pack: sub.pack
                })),
                groups: studentGroups.map(g => ({
                    id: g.id,
                    name: g.name,
                    level: g.level,
                    pack: g.pack,
                    studentCount: g._count.students
                })),
                liveSessions: liveSessions.slice(0, 10).map(s => ({
                    id: s.id,
                    title: s.title,
                    status: s.status,
                    scheduledAt: s.scheduledAt,
                    startedAt: s.startedAt,
                    endedAt: s.endedAt,
                    recordingUrl: s.recordingUrl,
                    group: { name: s.group.name, level: s.group.level?.name, pack: s.group.pack?.name },
                    trainer: s.trainer.fullName
                }))
            }
        });
    } catch (error) {
        console.error('Get student progression error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch student progression' });
    }
};

export const getRecommendations = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // 1. Get student info
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                fullName: true,
                groups: { include: { level: true } }
            }
        });
        if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

        const levelName = user.groups?.[0]?.level?.name || 'Non défini';

        // 2. Get active subscriptions
        const subscriptions = await prisma.userSubscription.findMany({
            where: { userId, status: 'ACTIVE' },
            include: { pack: true }
        });

        const subscribedPacks = subscriptions.map(s => s.pack.name);

        // 3. Use shared filter
        const { where: courseWhere, hasFilters } = await buildStudentCourseFilter(userId);

        // 4. Get all accessible courses with lessons for progress computation
        let allRecommendableCourses: any[] = [];
        if (hasFilters) {
            allRecommendableCourses = await prisma.course.findMany({
                where: courseWhere,
                include: {
                    modules: {
                        include: { lessons: { select: { id: true } } }
                    }
                }
            });
        }

        const lessonProgress = await prisma.lessonProgress.findMany({
            where: { userId },
            select: { lessonId: true }
        });
        const completedIds = new Set(lessonProgress.map(lp => lp.lessonId));

        // Compute per-course progress from LessonProgress
        const allCoursesProgress = allRecommendableCourses.map(course => {
            const allLessons = course.modules.flatMap((m: any) => m.lessons.map((l: any) => l.id));
            const completed = allLessons.filter((id: number) => completedIds.has(id)).length;
            return {
                id: course.id,
                title: course.title,
                subject: course.subject || course.language || course.category || 'Général',
                category: course.category || 'Général',
                totalLessons: allLessons.length,
                completedLessons: completed,
                progress: allLessons.length > 0 ? Math.round((completed / allLessons.length) * 100) : 0
            };
        });

        const enrolledCourses = allCoursesProgress.filter(c => c.completedLessons > 0);
        const startedCourseIds = new Set(enrolledCourses.map(c => c.id));

        // 5. Get quiz results
        const quizAttempts = await prisma.quizAttempt.findMany({
            where: { userId, completedAt: { not: null } },
            include: {
                quiz: { select: { title: true, course: { select: { subject: true, language: true, category: true } } } }
            }
        });

        const quizResults = quizAttempts.map(a => ({
            quizTitle: a.quiz.title,
            score: a.score || 0,
            total: a.totalQuestions,
            subject: a.quiz.course?.subject || a.quiz.course?.language || a.quiz.course?.category || 'Général'
        }));

        // 6. Identify weak/strong areas
        const subjectScores: Record<string, { total: number; scored: number; count: number }> = {};
        quizResults.forEach(q => {
            if (!subjectScores[q.subject]) subjectScores[q.subject] = { total: 0, scored: 0, count: 0 };
            subjectScores[q.subject].total += q.total;
            subjectScores[q.subject].scored += q.score;
            subjectScores[q.subject].count += 1;
        });

        const weakAreas: string[] = [];
        const strongAreas: string[] = [];
        Object.entries(subjectScores).forEach(([subject, data]) => {
            const pct = data.total > 0 ? Math.round((data.scored / data.total) * 100) : 0;
            if (pct < 50) weakAreas.push(subject);
            else if (pct >= 75) strongAreas.push(subject);
        });

        // 7. Available courses = accessible but not yet started
        const availableCourses = allCoursesProgress
            .filter(c => !startedCourseIds.has(c.id))
            .slice(0, 15)
            .map(c => ({ id: c.id, title: c.title, subject: c.subject, category: c.category }));

        // 8. Call AI for recommendations
        const recommendations = await generateRecommendations({
            name: user.fullName,
            level: levelName,
            subscribedPacks,
            enrolledCourses,
            quizResults,
            weakAreas,
            strongAreas,
            availableCourses: availableCourses.map(c => ({
                id: c.id,
                title: c.title,
                subject: c.subject || c.category || 'Général',
                category: c.category || 'Général'
            }))
        });

        return res.status(200).json({
            status: 'success',
            data: {
                recommendations,
                profile: {
                    weakAreas,
                    strongAreas,
                    subscribedPacks,
                    coursesInProgress: enrolledCourses.length,
                    quizzesTaken: quizResults.length,
                }
            }
        });
    } catch (error) {
        console.error('Get recommendations error:', error);
        return res.status(500).json({ status: 'error', message: 'Failed to generate recommendations' });
    }
};
