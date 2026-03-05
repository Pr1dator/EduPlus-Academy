import { Request, Response } from 'express';
import prisma from '../lib/prisma';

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

        res.status(201).json({ status: 'success', data: course });
    } catch (error) {
        console.error('Create Course error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création du cours. ' + (error instanceof Error ? error.message : '') });
    }
};

export const getCourses = async (req: any, res: Response) => {
    try {
        const { levelId, groupId, subject, type, languageLevel, category, language, authorId } = req.query;
        const user = req.user; // From authMiddleware

        // Helper for subject aliases
        const getSubjectAliases = (sub: string) => {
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

        let where: any = {};

        if (!user) {
            // Public or unauthorized access - show only published
            where.published = true;
        } else if (user.role === 'STUDENT') {
            where.published = true;

            // Get active subscriptions and their pack names/categories
            const activeSubscriptions = await prisma.userSubscription.findMany({
                where: {
                    userId: user.userId,
                    status: { in: ['ACTIVE', 'PAID', 'PENDING'] } // Re-enabling robustness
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
                .filter(s => s.pack.category === 'Language')
                .map(s => s.pack.name.replace('Pack ', ''));

            // Get language test results
            const testResults = await prisma.languageTestResult.findMany({
                where: { userId: user.userId }
            });

            // Build language filters (Subscription + Test result required)
            const languageConditions = testResults
                .filter(tr => subscribedLanguages.includes(tr.language))
                .map(tr => {
                    const levels = ['BEGINNER'];
                    if (tr.assignedLevel === 'INTERMEDIATE') levels.push('INTERMEDIATE');
                    if (tr.assignedLevel === 'ADVANCED') levels.push('INTERMEDIATE', 'ADVANCED');

                    return {
                        category: { in: ['Language', 'Langues'] },
                        language: tr.language,
                        languageLevel: { in: levels as any }
                    };
                });

            // Get student level/group context
            const studentGroupsWithLevel = await prisma.group.findMany({
                where: { students: { some: { id: user.userId } } },
                select: { levelId: true, id: true }
            });
            const studentLevelIds = studentGroupsWithLevel.map(g => g.levelId);
            const studentGroupIds = studentGroupsWithLevel.map(g => g.id);

            where.OR = [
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
            ];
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

        if (category) filterConditions.push({ category });
        if (levelId) filterConditions.push({ levelId: parseInt(levelId as string) });

        if (groupId) {
            const parsedGroupId = parseInt(groupId as string);
            filterConditions.push({
                OR: [
                    { groups: { some: { id: parsedGroupId } } },
                    { groups: { none: {} } }
                ]
            });
        } else if (levelId && !groupId) {
            filterConditions.push({ groups: { none: {} } });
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
                _count: {
                    select: { modules: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json({ status: 'success', data: courses });
    } catch (error) {
        console.error('Get Courses error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des cours' });
    }
};

export const getCourseById = async (req: Request, res: Response) => {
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
                level: true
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
        const { title, description, classId, subject, level, specialty, modules, thumbnailUrl, category, language, languageLevel, type } = req.body;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        // Use a transaction to ensure atomic update
        const updatedCourse = await prisma.$transaction(async (tx) => {
            // 1. Delete existing modules (this will cascade to lessons)
            await tx.module.deleteMany({ where: { courseId: parsedId } });

            return tx.course.update({
                where: { id: parsedId },
                data: {
                    title,
                    description,
                    levelId: classId ? parseInt(classId) : null,
                    subject,
                    thumbnailUrl: thumbnailUrl || null,
                    category: category || null,
                    language: language || null,
                    languageLevel: languageLevel || null,
                    type: type || undefined,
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
export const getCourseMetadata = async (req: Request, res: Response) => {
    try {
        const { category } = req.query;

        const [categories, languages, levels] = await Promise.all([
            // Always get all unique categories that have courses
            prisma.course.findMany({ select: { category: true }, distinct: ['category'] }),

            // Get languages/subjects for the selected category (or all if none selected)
            prisma.course.findMany({
                select: { language: true },
                distinct: ['language'],
                where: {
                    category: category ? (category as string) : undefined,
                    language: { not: null }
                }
            }),

            // Get levels for the selected category (or all if none selected)
            prisma.level.findMany({
                select: { name: true },
                distinct: ['name'],
                where: {
                    courses: category ? { some: { category: category as string } } : undefined
                }
            })
        ]);

        // Flatten levels: combine class names and language levels
        const distinctLevels = new Set<string>();
        levels.forEach(l => {
            if ((l as any).name) distinctLevels.add((l as any).name);
        });

        // Also add language levels if relevant
        const lLevels = await prisma.course.findMany({
            select: { languageLevel: true },
            distinct: ['languageLevel'],
            where: { category: category ? (category as string) : undefined }
        });
        lLevels.forEach(l => {
            if (l.languageLevel) distinctLevels.add(l.languageLevel);
        });

        res.status(200).json({
            status: 'success',
            data: {
                categories: categories.map(c => c.category).filter(Boolean),
                languages: languages.map(l => l.language).filter(Boolean),
                levels: Array.from(distinctLevels)
            }
        });
    } catch (error) {
        console.error('Metadata error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch course metadata' });
    }
};
