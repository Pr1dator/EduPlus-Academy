import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createCourse = async (req: Request, res: Response) => {
    try {
        const { title, description, authorId, classId, level, specialty, modules, thumbnailUrl, category, language } = req.body;

        if (!title || !authorId) {
            return res.status(400).json({ status: 'error', message: 'Le titre et l\'ID de l\'auteur sont requis' });
        }

        const parsedAuthorId = parseInt(authorId);
        const parsedClassId = classId ? parseInt(classId) : null;

        if (isNaN(parsedAuthorId) || (classId && isNaN(parsedClassId as number))) {
            return res.status(400).json({ status: 'error', message: 'IDs invalides' });
        }

        const course = await prisma.course.create({
            data: {
                title,
                description,
                authorId: parsedAuthorId,
                classId: parsedClassId,
                level: level || null,
                specialty: specialty || null,
                thumbnailUrl: thumbnailUrl || null,
                type: req.body.type || 'CLASS',
                category: category || null,
                language: language || null,
                languageLevel: req.body.languageLevel || null,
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
        const { classId, level, specialty, type, languageLevel, category, language } = req.query;
        const user = req.user; // From authMiddleware

        let where: any = {};

        if (!user) {
            // Public or unauthorized access - show only published
            where.published = true;
        } else if (user.role === 'STUDENT') {
            where.published = true;

            // Get active subscriptions and their pack categories
            const activeSubscriptions = await prisma.userSubscription.findMany({
                where: {
                    userId: user.userId,
                    status: 'ACTIVE'
                },
                include: { pack: true }
            });
            const studentPackCategories = activeSubscriptions.map(s => s.pack.category);

            // Get language test results
            const testResults = await prisma.languageTestResult.findMany({
                where: { userId: user.userId }
            });

            // Build language filters
            const languageConditions = testResults.map(tr => {
                const levels = ['BEGINNER'];
                if (tr.assignedLevel === 'INTERMEDIATE') levels.push('INTERMEDIATE');
                if (tr.assignedLevel === 'ADVANCED') levels.push('INTERMEDIATE', 'ADVANCED');

                return {
                    category: 'Langues',
                    language: tr.language,
                    languageLevel: { in: levels as any }
                };
            });

            // Base categories student has access to
            const scientificPacks = studentPackCategories.filter(c => c === 'Scientifique');
            const informatiquePacks = studentPackCategories.filter(c => c === 'Informatique');

            where.OR = [
                // Class-based courses for Scientifique (only if they have a Scientifique pack)
                ...(scientificPacks.length > 0 ? [{
                    category: 'Scientifique',
                    classId: user.classId || undefined
                }] : []),
                // Informatique courses (only if they have an Informatique pack)
                ...(informatiquePacks.length > 0 ? [{
                    category: 'Informatique'
                }] : []),
                // Specific language level filters
                ...languageConditions
            ];
        } else if (user.role === 'TRAINER') {
            // Trainers see only their own courses
            where.authorId = user.userId;
        } else if (user.role === 'ADMIN') {
            // Admins see everything
            // where is empty for now, filters applied below
        }

        // Apply manual filters (overrides or adds to role-based logic)
        if (category) where.category = category;
        if (language) where.language = language;
        if (classId) where.classId = parseInt(classId as string);
        if (level) where.level = level as any;
        if (specialty) where.specialty = specialty as any;
        if (type) where.type = type as any;
        if (languageLevel) {
            if (languageLevel === 'ALL') {
                // No specific level filter
            } else {
                where.languageLevel = languageLevel as any;
            }
        }

        const courses = await prisma.course.findMany({
            where,
            include: {
                author: {
                    select: { fullName: true }
                },
                class: {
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
                class: true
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
        const { title, description, classId, level, specialty, modules, thumbnailUrl, category, language, languageLevel, type } = req.body;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de cours invalide' });
        }

        // Use a transaction to ensure atomic update
        const updatedCourse = await prisma.$transaction(async (tx) => {
            // 1. Delete existing modules (this will cascade to lessons)
            await tx.module.deleteMany({ where: { courseId: parsedId } });

            // 2. Update course metadata and re-create modules/lessons
            return tx.course.update({
                where: { id: parsedId },
                data: {
                    title,
                    description,
                    classId: classId ? parseInt(classId) : null,
                    level: level || null,
                    specialty: specialty || null,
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
            prisma.course.findMany({
                select: { level: true, languageLevel: true },
                distinct: ['level', 'languageLevel'],
                where: {
                    category: category ? (category as string) : undefined
                }
            })
        ]);

        // Flatten levels: combine academic level and language level
        const distinctLevels = new Set<string>();
        levels.forEach(l => {
            if (l.level) distinctLevels.add(l.level);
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
