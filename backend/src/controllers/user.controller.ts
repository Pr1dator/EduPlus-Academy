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
                    include: { level: true, pack: true }
                },
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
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

        // Note: Subscription activation is now handled by admin via Payments page.
        // isPaymentVerified is set automatically when admin activates a subscription.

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
                    include: { level: true, pack: true }
                },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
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

export const getStudentStats = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // Get student's active subscriptions
        const subscriptions = await prisma.userSubscription.findMany({
            where: {
                userId,
                status: 'ACTIVE'
            },
            include: { pack: true }
        });

        // Get student's groups/levels
        const studentGroups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            select: { levelId: true, id: true }
        });
        const studentLevelIds = studentGroups.map(g => g.levelId);
        const studentGroupIds = studentGroups.map(g => g.id);

        // Helper for subject aliases
        const getSubjectAliases = (sub: string) => {
            const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
            const s = sub.toLowerCase();
            if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
            if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
            if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
            if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
            if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');
            return [...new Set(results)]; // Unique
        };

        // Build course filter similar to getCourses for STUDENT role
        const subscribedAcademicSubjects = subscriptions
            .filter(s => s.pack.category !== 'Language' && s.pack.category !== 'Langues')
            .map(s => s.pack.name);

        const subscribedLanguages = subscriptions
            .filter(s => s.pack.category === 'Language' || s.pack.category === 'Langues')
            .map(s => s.pack.name.replace('Pack ', '').trim());
        const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });

        const languageConditions = testResults
            .filter(tr => subscribedLanguageAliases.includes(tr.language))
            .map(tr => {
                const allLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
                const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : allLevels;
                return {
                    category: { in: ['Language', 'Langues', 'Langue', 'langues', 'language'] },
                    language: { in: getSubjectAliases(tr.language) },
                    languageLevel: { in: accessibleLevels as any }
                };
            });

        const courseWhere: any = {
            published: true,
            OR: [
                {
                    levelId: { in: studentLevelIds },
                    subject: { in: subscribedAcademicSubjects },
                    OR: [
                        { groups: { none: {} } },
                        { groups: { some: { id: { in: studentGroupIds } } } }
                    ]
                },
                ...languageConditions
            ]
        };

        // If student has no subscriptions, return zeros
        const hasFilters = subscribedAcademicSubjects.length > 0 || languageConditions.length > 0;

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
        const testResultsCount = testResults.length;
        const averageScore = testResults.length > 0
            ? Math.round(testResults.reduce((sum, tr) => sum + (tr.score || 0), 0) / testResults.length)
            : 0;

        // Active subscriptions count
        const activeSubscriptionsCount = subscriptions.length;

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

        // 1. Get student's active subscriptions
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
        const studentLevelIds = studentGroups.map(g => g.levelId);
        const studentGroupIds = studentGroups.map(g => g.id);

        // Helper for subject aliases
        const getSubjectAliases = (sub: string) => {
            const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
            const s = sub.toLowerCase();
            if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
            if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
            if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
            if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
            if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');
            return [...new Set(results)]; // Unique
        };

        // 3. Build course filter (same logic as getCourses for STUDENT)
        const subscribedAcademicSubjects = activeSubscriptions
            .filter(s => s.pack.category !== 'Language' && s.pack.category !== 'Langues')
            .map(s => s.pack.name);

        const subscribedLanguages = activeSubscriptions
            .filter(s => s.pack.category === 'Language' || s.pack.category === 'Langues')
            .map(s => s.pack.name.replace('Pack ', '').trim());
        const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });

        const allLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        const languageConditions = testResults
            .filter(tr => subscribedLanguageAliases.includes(tr.language))
            .map(tr => {
                const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : allLevels;
                return {
                    category: { in: ['Language', 'Langues', 'Langue', 'langues', 'language'] },
                    language: { in: getSubjectAliases(tr.language) },
                    languageLevel: { in: accessibleLevels as any }
                };
            });

        const hasFilters = subscribedAcademicSubjects.length > 0 || languageConditions.length > 0;

        // 4. Get all accessible courses with full module/lesson structure
        const courseWhere: any = hasFilters ? {
            published: true,
            OR: [
                {
                    levelId: { in: studentLevelIds },
                    subject: { in: subscribedAcademicSubjects },
                    OR: [
                        { groups: { none: {} } },
                        { groups: { some: { id: { in: studentGroupIds } } } }
                    ]
                },
                ...languageConditions
            ]
        } : { published: true, id: -1 }; // no results if no filters

        const courses = await prisma.course.findMany({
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
        });

        // 5. Get enrollments
        const enrollments = await prisma.enrollment.findMany({
            where: { userId },
            select: { courseId: true, enrolledAt: true }
        });
        const enrolledCourseIds = new Set(enrollments.map(e => e.courseId));

        // 5b. Get lesson progress
        const lessonProgress = await prisma.lessonProgress.findMany({
            where: { userId },
            select: { lessonId: true }
        });
        const completedLessonIdSet = new Set(lessonProgress.map(lp => lp.lessonId));

        // 6. Get live sessions from student's groups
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

        // 7. Compute KPIs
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

        // 8. Enrich courses with enrollment status and progress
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

        // 9. Group courses by subject/pack for a structured view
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

        // 2. Get active subscriptions — this is the key filter
        const subscriptions = await prisma.userSubscription.findMany({
            where: { userId, status: 'ACTIVE' },
            include: { pack: true }
        });

        const subscribedPacks = subscriptions.map(s => s.pack.name);

        // Helper for subject aliases (same as getStudentStats)
        const getSubjectAliases = (sub: string) => {
            const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
            const s = sub.toLowerCase();
            if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
            if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
            if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
            if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
            if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');
            return [...new Set(results)];
        };

        // Build subscription-based course filter (same as getStudentStats)
        const subscribedAcademicSubjects = subscriptions
            .filter(s => s.pack.category !== 'Language' && s.pack.category !== 'Langues')
            .map(s => s.pack.name);

        const subscribedLanguages = subscriptions
            .filter(s => s.pack.category === 'Language' || s.pack.category === 'Langues')
            .map(s => s.pack.name.replace('Pack ', '').trim());
        const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

        const studentGroups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            select: { levelId: true, id: true }
        });
        const studentLevelIds = studentGroups.map(g => g.levelId);
        const studentGroupIds = studentGroups.map(g => g.id);

        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });

        const languageConditions = testResults
            .filter(tr => subscribedLanguageAliases.includes(tr.language))
            .map(tr => {
                const allLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
                const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : allLevels;
                return {
                    category: { in: ['Language', 'Langues', 'Langue', 'langues', 'language'] },
                    language: { in: getSubjectAliases(tr.language) },
                    languageLevel: { in: accessibleLevels as any }
                };
            });

        const hasFilters = subscribedAcademicSubjects.length > 0 || languageConditions.length > 0;

        // 3. Get all accessible courses with lessons for progress computation (using LessonProgress, not Enrollment)
        let allRecommendableCourses: any[] = [];
        if (hasFilters) {
            allRecommendableCourses = await prisma.course.findMany({
                where: {
                    published: true,
                    OR: [
                        {
                            levelId: { in: studentLevelIds },
                            subject: { in: subscribedAcademicSubjects },
                            OR: [
                                { groups: { none: {} } },
                                { groups: { some: { id: { in: studentGroupIds } } } }
                            ]
                        },
                        ...languageConditions
                    ]
                },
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

        // Compute per-course progress from LessonProgress (works without Enrollment records)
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

        // 4. Get quiz results (exclude pending reviews from score calculation for accuracy)
        const quizAttempts = await prisma.quizAttempt.findMany({
            where: {
                userId,
                completedAt: { not: null },
                status: { in: ['COMPLETED', 'REVIEWED'] }
            },
            include: {
                quiz: { select: { title: true, course: { select: { subject: true, language: true, category: true } } } }
            }
        });

        const quizResults = quizAttempts.map(a => {
            const currentScore = a.finalScore !== null ? a.finalScore : (a.score || 0);
            return {
                quizTitle: a.quiz.title,
                score: currentScore,
                total: a.totalQuestions,
                subject: a.quiz.course?.subject || a.quiz.course?.language || a.quiz.course?.category || 'Général'
            };
        });

        // 5. Identify weak/strong areas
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

        // 6. Available courses = accessible but not yet started (derived from already-fetched data)
        const availableCourses = allCoursesProgress
            .filter(c => !startedCourseIds.has(c.id))
            .slice(0, 15)
            .map(c => ({ id: c.id, title: c.title, subject: c.subject, category: c.category }));

        // 7. Call AI for recommendations
        const { generateRecommendations } = require('../lib/aiService');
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
        await prisma.user.delete({
            where: { id: parseInt(id as string) }
        });

        res.status(200).json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete user' });
    }
};
