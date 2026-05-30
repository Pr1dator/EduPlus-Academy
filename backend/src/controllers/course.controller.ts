import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { createSystemNotification } from './notification.controller';
import { AuthRequest } from '../middleware/auth.middleware';
import { isLanguageCategory, LANGUAGE_CATEGORIES } from '../lib/categoryUtils';
import { onLessonCompleted, onCourseCompleted, AchievementData } from '../lib/gamificationService';

export const createCourse = async (req: Request, res: Response) => {
    try {
        const { title, description, authorId, levelId, groupId, subject, modules, thumbnailUrl, category, language, languageLevel, type } = req.body;

        if (!title || !authorId) {
            return res.status(400).json({ status: 'error', message: 'Le titre et l\'ID de l\'auteur sont requis' });
        }

        const parsedAuthorId = parseInt(authorId);
        const parsedLevelId = levelId ? parseInt(levelId) : null;
        const parsedGroupId = groupId ? parseInt(groupId) : null;

        if (isNaN(parsedAuthorId) || (levelId && isNaN(parsedLevelId as number))) {
            return res.status(400).json({ status: 'error', message: 'IDs invalides' });
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                authorId: parsedAuthorId,
                levelId: parsedLevelId,
                groups: parsedGroupId ? { connect: [{ id: parsedGroupId }] } : undefined,
                subject,
                thumbnailUrl: thumbnailUrl || null,
                type: type || 'CLASS',
                category: category || null,
                language: language || null,
                languageLevel: languageLevel || null,
                published: true,
                modules: modules ? {
                    create: modules.map((mod: any, mIndex: number) => ({
                        title: mod.title,
                        order: mIndex + 1,
                        lessons: {
                            create: mod.lessons.map((lesson: any, lIndex: number) => ({
                                title: lesson.title,
                                type: lesson.type.toUpperCase(), // Enum mapping
                                content: lesson.type === 'text' ? lesson.content : null,
                                url: lesson.type !== 'text' ? lesson.content : null,
                                order: lIndex + 1,
                            }))
                        }
                    }))
                } : undefined
            },
            include: {
                modules: {
                    include: {
                        lessons: true
                    }
                }
            }
        });

        // Resolve relevant packs for the course to target notifications
        const author = await prisma.user.findUnique({ where: { id: parsedAuthorId }, select: { fullName: true } });

        if (parsedGroupId) {
            const group = await prisma.group.findUnique({ where: { id: parsedGroupId }, select: { packId: true } });
            createSystemNotification({
                title: '📚 Nouveau cours disponible',
                message: `"${course.title}" vient d'être publié par ${author?.fullName || 'un formateur'}. Découvrez-le maintenant !`,
                target: 'GROUP',
                type: 'COURSE',
                sourceId: course.id,
                actorId: parsedAuthorId,
                groupId: parsedGroupId,
                packId: group?.packId || undefined,
            });
        } else {
            // Target students who are eligible for this course based on their packs and level.
            // For now, we will create a 'STUDENTS' notification, but the backend fetch/socket will filter it.
            createSystemNotification({
                title: '📚 Nouveau cours disponible',
                message: `"${course.title}" vient d'être publié par ${author?.fullName || 'un formateur'}. Découvrez-le maintenant !`,
                target: 'STUDENTS',
                type: 'COURSE',
                sourceId: course.id,
                actorId: parsedAuthorId,
            });
        }

        res.status(201).json({ status: 'success', data: course });
    } catch (error) {
        console.error('Create Course error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création du cours. ' + (error instanceof Error ? error.message : '') });
    }
};

export const getSubjectAliases = (sub: string) => {
    const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
    const s = sub.toLowerCase();
    if (s.includes('math')) results.push('Mathématiques', 'Math', 'math', 'Maths', 'maths');
    if (s.includes('phys') || s.includes('chimie')) results.push('Physique-Chimie', 'Physique', 'physique', 'Chimie', 'chimie');
    if (s.includes('svt')) results.push('SVT', 'svt', 'Svt', 'Science', 'Sciences');

    // Language mappings
    if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
    if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
    if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
    if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
    if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');

    return [...new Set(results)]; // Unique
};

export const getStudentCourseWhereClause = async (userId: number) => {
    const activeSubscriptions = await prisma.userSubscription.findMany({
        where: {
            userId: userId,
            status: 'ACTIVE'
        },
        include: { pack: true }
    });

    // Academic subjects the student has paid for
    const subscribedAcademicSubjects = activeSubscriptions
        .filter(s => s.pack.category !== 'Language')
        .map(s => s.pack.name);

    const subjectFilters = subscribedAcademicSubjects.flatMap(getSubjectAliases);

    // Languages the student has paid for
    const subscribedLanguages = activeSubscriptions
        .filter(s => s.pack.category === 'Language' || s.pack.category === 'Langues')
        .map(s => s.pack.name.replace('Pack ', '').trim());
    const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

    // Get language test results
    const testResults = await prisma.languageTestResult.findMany({
        where: { userId: userId }
    });

    // Build language filters (Subscription + Test result required)
    const levelHierarchy = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const languageConditions = testResults
        .filter(tr => subscribedLanguageAliases.includes(tr.language))
        .map(tr => {
            const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : levelHierarchy;

            return {
                category: { in: LANGUAGE_CATEGORIES },
                language: { in: getSubjectAliases(tr.language) },
                languageLevel: { in: accessibleLevels as any }
            };
        });

    // Get student level/group context
    const activePackIds = activeSubscriptions.map(s => s.packId);
    const studentGroupsWithLevel = await prisma.group.findMany({
        where: {
            students: { some: { id: userId } },
            OR: [
                { packId: { in: activePackIds } },
                { packId: null }
            ]
        },
        select: { levelId: true, id: true }
    });
    const studentLevelIds = studentGroupsWithLevel.map(g => g.levelId);
    const studentGroupIds = studentGroupsWithLevel.map(g => g.id);

    return {
        OR: [
            // Academic path: Level/Group match AND Subject match
            {
                levelId: { in: studentLevelIds },
                subject: { in: subjectFilters },
                OR: [
                    { groups: { none: {} } },
                    { groups: { some: { id: { in: studentGroupIds } } } }
                ]
            },
            // Language path: Subscription + Placement match
            ...languageConditions
        ]
    };
};

export const getCourses = async (req: AuthRequest, res: Response) => {
    try {
        const { levelId, groupId, subject, type, languageLevel, category, language, authorId, title } = req.query;
        const user = req.user; // From authMiddleware

        let where: any = {};

        if (title) {
            where.title = {
                contains: title as string,
                mode: 'insensitive'
            };
        }

        if (!user) {
            // Public or unauthorized access - show only published
            where.published = true;
        } else if (user.role === 'STUDENT') {
            where.published = true;
            where.OR = (await getStudentCourseWhereClause(user.userId)).OR;
        } else if (user.role === 'TRAINER') {
            // Trainers see only their own courses by default
            where.authorId = user.userId;
        } else if (user.role === 'ADMIN') {
            // Admins see everything by default, but can filter by authorId
            if (authorId) {
                where.authorId = parseInt(authorId as string);
            }
        }

        // Apply manual filters
        const filterConditions: any[] = [];

        if (category) {
            if (category === 'ACADEMIC') {
                filterConditions.push({
                    OR: [
                        { category: { notIn: LANGUAGE_CATEGORIES } },
                        { category: null }
                    ],
                    type: 'CLASS'
                });
            } else if (isLanguageCategory(category as string)) {
                filterConditions.push({
                    OR: [
                        { category: { in: LANGUAGE_CATEGORIES } },
                        { type: 'LANGUAGE' }
                    ]
                });
            } else {
                filterConditions.push({ category });
            }
        }
        if (levelId) filterConditions.push({ levelId: parseInt(levelId as string) });


        if (groupId) {
            const parsedGroupId = parseInt(groupId as string);
            filterConditions.push({
                OR: [
                    { groups: { some: { id: parsedGroupId } } },
                    { groups: { none: {} } }
                ]
            });
        }

        // Handle Subject vs Language smartly with Aliases
        if (subject || language) {
            const searchVal = (subject || language) as string;
            const aliases = getSubjectAliases(searchVal);
            filterConditions.push({
                OR: [
                    { subject: { in: aliases } },
                    { language: { in: aliases } }
                ]
            });
        }

        if (type) filterConditions.push({ type: type as any });

        if (languageLevel && languageLevel !== 'ALL') {
            filterConditions.push({ languageLevel: languageLevel as any });
        }

        // Combine role-based 'where' with manual 'filterConditions'
        if (filterConditions.length > 0) {
            where = {
                AND: [
                    where,
                    ...filterConditions
                ]
            };
        }

        const courses = await prisma.course.findMany({
            where,
            include: {
                author: {
                    select: { fullName: true }
                },
                level: {
                    select: { name: true }
                },
                pack: {
                    select: { category: true, name: true }
                },
                _count: {
                    select: { modules: true, students: true }
                },
                quizzes: user?.role === 'STUDENT' ? {
                    where: { isPublished: true, type: 'COURSE' },
                    include: {
                        attempts: {
                            where: { userId: user.userId },
                            select: {
                                id: true,
                                score: true,
                                finalScore: true,
                                totalQuestions: true,
                                status: true,
                                completedAt: true,
                                reviewerComments: true
                            }
                        }
                    }
                } : false
            },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json({ status: 'success', data: courses });
    } catch (error) {
        console.error('Get Courses error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des cours' });
    }
};

export const getCourseById = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        const course = await prisma.course.findUnique({
            where: { id: parsedId },
            include: {
                author: {
                    select: { fullName: true }
                },
                modules: {
                    orderBy: { order: 'asc' },
                    include: {
                        lessons: {
                            orderBy: { order: 'asc' }
                        }
                    }
                },
                level: true,
                quizzes: {
                    where: { isPublished: true, type: 'COURSE' },
                    include: {
                        attempts: {
                            where: req.user?.role === 'STUDENT' ? { userId: req.user.userId } : undefined,
                            select: {
                                id: true,
                                userId: true,
                                score: true,
                                finalScore: true,
                                totalQuestions: true,
                                status: true,
                                completedAt: true,
                                reviewerComments: true
                            }
                        }
                    }
                }
            }
        });

        if (!course) {
            return res.status(404).json({ status: 'error', message: 'Cours non trouvé' });
        }

        res.status(200).json({ status: 'success', data: course });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération du cours' });
    }
};
export const updateCourse = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, levelId, groupId, subject, modules, thumbnailUrl, category, language, languageLevel, type } = req.body;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        const parsedLevelId = levelId ? parseInt(levelId) : null;
        const parsedGroupId = groupId ? parseInt(groupId) : null;

        // Use a transaction to ensure atomic update
        const updatedCourse = await prisma.$transaction(async (tx) => {
            // 1. Delete existing modules (this will cascade to lessons)
            await tx.module.deleteMany({ where: { courseId: parsedId } });

            // 2. Disconnect existing groups before reconnecting
            await tx.course.update({
                where: { id: parsedId },
                data: { groups: { set: [] } }
            });

            return tx.course.update({
                where: { id: parsedId },
                data: {
                    title,
                    description,
                    levelId: parsedLevelId,
                    subject,
                    thumbnailUrl: thumbnailUrl || null,
                    category: category || null,
                    language: language || null,
                    languageLevel: languageLevel || null,
                    type: type || undefined,
                    groups: parsedGroupId ? { connect: [{ id: parsedGroupId }] } : undefined,
                    modules: modules ? {
                        create: modules.map((mod: any, mIndex: number) => ({
                            title: mod.title,
                            order: mIndex + 1,
                            lessons: {
                                create: mod.lessons.map((lesson: any, lIndex: number) => ({
                                    title: lesson.title,
                                    type: lesson.type.toUpperCase(),
                                    content: lesson.type === 'TEXT' || lesson.type === 'text' ? lesson.content : null,
                                    url: (lesson.type !== 'TEXT' && lesson.type !== 'text') ? (lesson.url || lesson.content) : null,
                                    order: lIndex + 1,
                                }))
                            }
                        }))
                    } : undefined
                },
                include: {
                    modules: {
                        include: { lessons: true }
                    }
                }
            });
        });

        res.status(200).json({ status: 'success', data: updatedCourse });
    } catch (error) {
        console.error('Update Course error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la mise à jour du cours' });
    }
};

export const deleteCourse = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        await prisma.course.delete({
            where: { id: parsedId }
        });

        res.status(200).json({ status: 'success', message: 'Cours supprimé avec succès' });
    } catch (error) {
        console.error('Delete Course error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la suppression du cours' });
    }
};

export const toggleLessonComplete = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const lessonId = parseInt(req.params.lessonId as string);

        if (!userId || isNaN(lessonId)) {
            return res.status(400).json({ status: 'error', message: 'Paramètres invalides' });
        }

        const existing = await prisma.lessonProgress.findUnique({
            where: { userId_lessonId: { userId, lessonId } }
        });

        if (existing) {
            await prisma.lessonProgress.delete({ where: { id: existing.id } });
            return res.status(200).json({ status: 'success', data: { completed: false, lessonId } });
        }

        await prisma.lessonProgress.create({ data: { userId, lessonId } });

        // Gamification: award XP, check achievements, detect course completion
        let xpEarned = 0;
        let newAchievements: AchievementData[] = [];
        let courseCompleted = false;

        try {
            const gamResult = await onLessonCompleted(userId);
            xpEarned += gamResult.xpEarned;
            newAchievements.push(...gamResult.newAchievements);

            // Check if the entire course is now completed
            const lesson = await prisma.lesson.findUnique({
                where: { id: lessonId },
                select: { module: { select: { courseId: true } } }
            });

            if (lesson?.module?.courseId) {
                const course = await prisma.course.findUnique({
                    where: { id: lesson.module.courseId },
                    select: { modules: { select: { lessons: { select: { id: true } } } } }
                });

                if (course) {
                    const allLessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
                    const completedLessons = await prisma.lessonProgress.findMany({
                        where: { userId, lessonId: { in: allLessonIds } },
                        select: { lessonId: true }
                    });

                    if (completedLessons.length >= allLessonIds.length && allLessonIds.length > 0) {
                        courseCompleted = true;
                        const courseResult = await onCourseCompleted(userId);
                        xpEarned += courseResult.xpEarned;
                        newAchievements.push(...courseResult.newAchievements);
                    }
                }
            }
        } catch (gamErr) {
            console.error('Gamification error (non-blocking):', gamErr);
        }

        res.status(200).json({
            status: 'success',
            data: { completed: true, lessonId, xpEarned, newAchievements, courseCompleted }
        });
    } catch (error) {
        console.error('Toggle lesson complete error:', error);
        res.status(500).json({ status: 'error', message: 'Échec du changement de statut' });
    }
};

export const getCourseProgress = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const courseId = parseInt(req.params.id as string);

        if (!userId || isNaN(courseId)) {
            return res.status(400).json({ status: 'error', message: 'Paramètres invalides' });
        }

        const course = await prisma.course.findUnique({
            where: { id: courseId },
            select: {
                modules: {
                    select: { lessons: { select: { id: true } } }
                }
            }
        });

        if (!course) {
            return res.status(404).json({ status: 'error', message: 'Cours non trouvé' });
        }

        const allLessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));

        const completedLessons = await prisma.lessonProgress.findMany({
            where: { userId, lessonId: { in: allLessonIds } },
            select: { lessonId: true }
        });

        res.status(200).json({
            status: 'success',
            data: {
                completedLessonIds: completedLessons.map(lp => lp.lessonId),
                totalLessons: allLessonIds.length,
                completedCount: completedLessons.length,
                progressPercent: allLessonIds.length > 0
                    ? Math.round((completedLessons.length / allLessonIds.length) * 100)
                    : 0
            }
        });
    } catch (error) {
        console.error('Get course progress error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la récupération de la progression' });
    }
};

export const getCourseMetadata = async (req: Request, res: Response) => {
    try {
        const { category } = req.query;

        const whereClause: any = category === 'ACADEMIC'
            ? { OR: [{ category: { notIn: LANGUAGE_CATEGORIES } }, { category: null }] }
            : (isLanguageCategory(category as string) ? { category: { in: LANGUAGE_CATEGORIES } } : (category ? { category: category as string } : {}));

        const [categories, subjects, languages, levels] = await Promise.all([
            // Always get all unique categories that have courses
            prisma.course.findMany({ select: { category: true }, distinct: ['category'] }),

            // Get unique subjects
            prisma.course.findMany({
                select: { subject: true },
                distinct: ['subject'],
                where: {
                    ...whereClause,
                    subject: { not: null }
                }
            }),

            // Get languages for the selected category
            prisma.course.findMany({
                select: { language: true },
                distinct: ['language'],
                where: {
                    ...whereClause,
                    language: { not: null }
                }
            }),

            // Get levels for the selected category
            prisma.level.findMany({
                select: { name: true },
                distinct: ['name'],
                where: {
                    courses: category === 'ACADEMIC'
                        ? { some: { OR: [{ category: { notIn: LANGUAGE_CATEGORIES } }, { category: null }] } }
                        : (isLanguageCategory(category as string)
                            ? { some: { category: { in: LANGUAGE_CATEGORIES } } }
                            : (category ? { some: { category: category as string } } : undefined))
                }
            })
        ]);


        // Flatten levels: combine class names and language levels
        const distinctLevels = new Set<string>();
        levels.forEach(l => {
            if ((l as any).name) distinctLevels.add((l as any).name);
        });

        const lLevels = await prisma.course.findMany({
            select: { languageLevel: true },
            distinct: ['languageLevel'],
            where: { category: category ? (category as string) : undefined }
        });
        lLevels.forEach(l => {
            if (l.languageLevel) distinctLevels.add(l.languageLevel);
        });

        // Combine subjects and languages for the "Matière/Langue" filter
        const allSubjects = [
            ...subjects.map(s => s.subject),
            ...languages.map(l => l.language)
        ].filter(Boolean) as string[];

        res.status(200).json({
            status: 'success',
            data: {
                categories: categories.map(c => c.category).filter(Boolean),
                languages: [...new Set(allSubjects)], // Unique combined list
                levels: Array.from(distinctLevels)
            }
        });

    } catch (error) {
        console.error('Metadata error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch course metadata' });
    }
};

export const togglePublish = async (req: Request, res: Response) => {
    try {
        const parsedId = parseInt(req.params.id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        const course = await prisma.course.findUnique({ where: { id: parsedId } });

        if (!course) {
            return res.status(404).json({ status: 'error', message: 'Cours non trouvé' });
        }

        const updated = await prisma.course.update({
            where: { id: parsedId },
            data: { published: !course.published }
        });

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('Toggle publish error:', error);
        res.status(500).json({ status: 'error', message: 'Échec du changement de statut de publication' });
    }
};
