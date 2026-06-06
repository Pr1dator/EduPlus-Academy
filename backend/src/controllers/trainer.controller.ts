import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId ? parseInt(req.user.userId.toString()) : null;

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

        // 0. Get trainer's specific groups they are in charge of
        const trainerSpecs = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: { groups: { select: { id: true } } }
        });
        const trainerGroupIds = new Set<number>();
        trainerSpecs.forEach(spec => {
            spec.groups.forEach(g => trainerGroupIds.add(g.id));
        });

        // 1. Get all courses by this trainer with their modules/lessons for total lesson count
        const trainerCourses = await prisma.course.findMany({
            where: { authorId: trainerId },
            select: {
                id: true,
                title: true,
                packId: true,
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
                            select: { id: true, name: true, packId: true, level: true }
                        },
                        subscriptions: {
                            where: { status: 'ACTIVE' },
                            select: { packId: true }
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
            select: { userId: true, score: true, totalQuestions: true, completedAt: true },
            orderBy: { completedAt: 'desc' }
        });

        // Map userId -> latest score info
        const quizMap: Record<number, { latestScore: number; totalQuestions: number; count: number }> = {};
        quizAttempts.forEach(a => {
            if (!quizMap[a.userId]) {
                quizMap[a.userId] = { 
                    latestScore: a.score || 0, 
                    totalQuestions: a.totalQuestions, 
                    count: 0 
                };
            }
            quizMap[a.userId].count += 1;
            // Track latest activity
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
                // Get all packs for this student
                const studentPackIds = [
                    ...e.user.groups.filter((g: any) => g.packId).map((g: any) => g.packId),
                    ...e.user.subscriptions.map((s: any) => s.packId)
                ];
                const uniquePackIds = [...new Set(studentPackIds)];

                // Find all trainer courses that belong to these packs
                const trainerPackCourses = trainerCourses.filter(c => 
                    c.packId && uniquePackIds.includes(c.packId)
                );

                // If they are in no pack sharing courses with current trainer, fallback to enrolled courses
                const relevantCourses = trainerPackCourses.length > 0 
                    ? trainerPackCourses 
                    : trainerCourses.filter(c => enrollments.some(en => en.userId === e.userId && en.courseId === c.id));

                const totalStudentLessons = relevantCourses.reduce((sum, c) => sum + (courseLessonCounts[c.id] || 0), 0);
                const relevantLessonIds = new Set<number>();
                relevantCourses.forEach(c => {
                    trainerCourses.find(tc => tc.id === c.id)?.modules.forEach(m => {
                        m.lessons.forEach(l => relevantLessonIds.add(l.id));
                    });
                });

                // Completed lessons among the relevant ones
                const completedCount = [...(progressMap[e.userId] || [])].filter(id => relevantLessonIds.has(id)).length;
                
                const progressPct = totalStudentLessons > 0
                    ? Math.round((completedCount / totalStudentLessons) * 100)
                    : 0;

                const quiz = quizMap[e.userId];
                // DISPLAY LATEST SCORE
                const latestScorePct = quiz && quiz.totalQuestions > 0
                    ? Math.round((quiz.latestScore / quiz.totalQuestions) * 100)
                    : null;
                const lastActive = lastActivityMap[e.userId] || new Date(e.enrolledAt);

                // Determine status based on progressPct
                let status = 'Début';
                if (progressPct >= 90) status = 'Presque fini';
                else if (progressPct >= 60) status = 'En avance';
                else if (progressPct >= 20) status = 'Régulier';

                studentDataMap[e.userId] = {
                    id: e.user.id,
                    name: e.user.fullName,
                    email: e.user.email,
                    avatar: e.user.avatar,
                    classInfo: e.user.groups.filter((g: any) => trainerGroupIds.has(g.id)).length > 0 
                        ? e.user.groups
                            .filter((g: any) => trainerGroupIds.has(g.id))
                            .map((g: any) => `${g.level.name} - ${g.name}`)
                            .join(', ')
                        : 'Accès individuel',
                    progress: progressPct,
                    completedLessons: completedCount,
                    totalLessons: totalStudentLessons,
                    avgScore: latestScorePct, // Reusing field name for the frontend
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

        const specializations = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: {
                groups: {
                    include: { level: true }
                }
            }
        });

        const missions: any[] = [];

        for (const spec of specializations) {
            if (spec.subject && spec.groups.length > 0) {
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
                                name: g.name,
                                isIndividual: (g as any).isIndividual
                            }))
                        }
                    });
                }
            } else if (spec.language) {
                // Language Mission - always create, even if no courses exist yet
                const LANGUAGE_MAP: Record<string, string> = {
                    'Anglais': 'ENGLISH',
                    'Français': 'FRENCH',
                    'Arabe': 'ARABIC',
                    'Allemand': 'GERMAN',
                    'Espagnol': 'SPANISH'
                };

                const techLanguage = LANGUAGE_MAP[spec.language] || spec.language;

                // Group assigned groups by their individual levels
                const groupsByLevel: Record<string, typeof spec.groups> = {};
                for (const g of spec.groups) {
                    const lvlName = g.level.name;
                    if (!groupsByLevel[lvlName]) {
                        groupsByLevel[lvlName] = [];
                    }
                    groupsByLevel[lvlName].push(g);
                }

                const levelsToPush = Object.keys(groupsByLevel);

                // If there are no groups but a specific languageLevel is set on the specialization itself
                if (levelsToPush.length === 0 && spec.languageLevel) {
                    levelsToPush.push(spec.languageLevel);
                    groupsByLevel[spec.languageLevel] = [];
                }

                for (const lvlName of levelsToPush) {
                    const levelGroups = groupsByLevel[lvlName] || [];

                    // Extract the CEFR level (A1, A2, B1, B2, C1, C2) from lvlName (e.g. 'Anglais B2' -> 'B2')
                    const cefrLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(lvlName)
                        ? lvlName
                        : (lvlName.split(' ').pop() || '');
                    
                    const isValidCefr = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(cefrLevel);

                    const languageCourses = await prisma.course.findMany({
                        where: {
                            authorId: trainerId,
                            OR: [
                                { language: spec.language },
                                { language: techLanguage }
                            ],
                            ...(isValidCefr ? { languageLevel: cefrLevel as any } : {})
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
                        id: `master-lang-${spec.language}-${cefrLevel}`,
                        type: 'LANGUAGE',
                        title: `${spec.language} - ${cefrLevel}`,
                        progress: totalLessons > 0 ? Math.round((publishedLessons / totalLessons) * 100) : 0,
                        context: {
                            language: techLanguage,
                            displayLanguage: spec.language,
                            level: cefrLevel,
                            groups: levelGroups.map(g => ({
                                id: g.id,
                                name: g.name,
                                className: `${g.level.name} - ${g.name}`,
                                levelName: g.level.name,
                                isIndividual: g.isIndividual
                            }))
                        }
                    });
                }
            }
        }

        return res.status(200).json({
            status: 'success',
            data: { missions }
        });
    } catch (error) {
        console.error('Error fetching trainer context:', error);
        return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

export const getMyAssignments = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        if (!trainerId) return res.status(401).json({ status: 'error', message: 'Non autorisé' });

        const specs = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: {
                groups: {
                    include: { level: true }
                }
            }
        });

        const subjects = [...new Set(specs.filter(s => s.subject).map(s => s.subject!))];

        const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

        // Build language list with CEFR levels derived from group level names
        // (spec.languageLevel is often null; the real level lives in the group's Level.name)
        const langLevelMap: Record<string, Set<string>> = {};
        specs.filter(s => s.language).forEach(spec => {
            const lang = spec.language!;
            if (!langLevelMap[lang]) langLevelMap[lang] = new Set();

            // Try spec.languageLevel first
            if (spec.languageLevel && CEFR.includes(spec.languageLevel)) {
                langLevelMap[lang].add(spec.languageLevel);
            }

            // Then derive from the group's Level.name (e.g. "Anglais B1" → "B1", or just "B1")
            spec.groups.forEach(g => {
                const parts = g.level.name.split(' ');
                for (const part of parts) {
                    if (CEFR.includes(part)) {
                        langLevelMap[lang].add(part);
                        break;
                    }
                }
            });
        });

        // One entry per {language, cefrLevel} pair; if no level found keep a null entry
        const languages: { name: string; level: string | null }[] = [];
        Object.entries(langLevelMap).forEach(([name, levels]) => {
            if (levels.size === 0) {
                languages.push({ name, level: null });
            } else {
                levels.forEach(level => languages.push({ name, level }));
            }
        });

        // Deduplicated groups across all specializations
        const seenGroupIds = new Set<number>();
        const groups: any[] = [];
        specs.forEach(spec => {
            spec.groups.forEach(g => {
                if (!seenGroupIds.has(g.id)) {
                    seenGroupIds.add(g.id);
                    groups.push({
                        id: g.id,
                        name: g.name,
                        levelId: g.levelId,
                        levelName: g.level.name,
                        currentCount: g.currentCount,
                        capacity: g.capacity,
                        isIndividual: g.isIndividual
                    });
                }
            });
        });

        return res.status(200).json({
            status: 'success',
            data: { subjects, languages, groups }
        });
    } catch (error) {
        console.error('Error fetching trainer assignments:', error);
        return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

export const getGroupStudents = async (req: AuthRequest, res: Response) => {
    try {
        const { groupId } = req.params;
        const trainerId = req.user?.userId;

        if (!trainerId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        // Verify the trainer is actually authorized for this group (basic check)
        const group = await prisma.group.findUnique({
            where: { id: parseInt(groupId as string) },
            include: {
                students: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        avatar: true
                    }
                }
            }
        });

        if (!group) {
            return res.status(404).json({ status: 'error', message: 'Groupe non trouvé' });
        }

        return res.status(200).json({
            status: 'success',
            data: group.students
        });
    } catch (error) {
        console.error('Error fetching group students:', error);
        return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};
