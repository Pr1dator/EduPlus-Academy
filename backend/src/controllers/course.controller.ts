import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createCourse = async (req: Request, res: Response) => {
    try {
        const { title, description, authorId, classId, level, specialty, modules, thumbnailUrl } = req.body;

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

export const getCourses = async (req: Request, res: Response) => {
    try {
        const { classId, level, specialty, type, languageLevel, userId } = req.query;

        const where: any = { published: true };

        // Role-based filtering if userId is provided
        if (userId) {
            const user = await prisma.user.findUnique({
                where: { id: parseInt(userId as string) }
            });

            if (user && user.role === 'STUDENT') {
                // Get active subscriptions (packs)
                const activeSubscriptions = await prisma.userSubscription.findMany({
                    where: {
                        userId: user.id,
                        status: 'ACTIVE'
                    },
                    select: { packId: true }
                });
                const packIds = activeSubscriptions.map(s => s.packId);

                // progressive language access logic
                const levels = ['BEGINNER'];
                if (user.languageLevel === 'INTERMEDIATE') levels.push('INTERMEDIATE');
                if (user.languageLevel === 'ADVANCED') levels.push('INTERMEDIATE', 'ADVANCED');

                where.OR = [
                    // Class-based courses for the student's class
                    {
                        type: 'CLASS',
                        classId: user.classId || undefined
                    },
                    // Pack-based courses for subscribed packs
                    {
                        packId: { in: packIds }
                    },
                    // Language courses up to student's level
                    {
                        type: 'LANGUAGE',
                        languageLevel: { in: levels as any }
                    }
                ];
            }
        } else {
            // Manual filters (useful for trainers/previews)
            if (classId) where.classId = parseInt(classId as string);
            if (level) where.level = level as any;
            if (specialty) where.specialty = specialty as any;
            if (type) where.type = type as any;
            if (languageLevel) where.languageLevel = languageLevel as any;
        }

        const courses = await prisma.course.findMany({
            where,
            include: {
                author: {
                    select: { fullName: true }
                },
                class: {
                    select: { name: true }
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
        const { title, description, classId, level, specialty, modules, thumbnailUrl } = req.body;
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
