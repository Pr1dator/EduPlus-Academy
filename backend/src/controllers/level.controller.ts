import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getAllLevels = async (req: Request, res: Response) => {
    try {
        const levels = await prisma.level.findMany({
            orderBy: { order: 'asc' },
            include: {
                groups: {
                    orderBy: { name: 'asc' },
                    include: {
                        pack: true,
                        _count: {
                            select: { students: true }
                        }
                    }
                },
                _count: {
                    select: { courses: true }
                }
            }
        });
        res.status(200).json({ status: 'success', data: levels });
    } catch (error) {
        console.error('Get Levels error:', error);
        res.status(500).json({ status: 'error', message: 'Impossible de récupérer les niveaux' });
    }
};

export const createGroup = async (req: Request, res: Response) => {
    try {
        const { levelId, packId } = req.body;

        if (!levelId) {
            return res.status(400).json({ status: 'error', message: 'ID de niveau requis' });
        }

        const parsedLevelId = parseInt(levelId.toString());
        const parsedPackId = packId ? parseInt(packId.toString()) : null;

        // Find existing groups scoped to this level+pack to determine the next name
        const existingGroups = await prisma.group.findMany({
            where: {
                levelId: parsedLevelId,
                ...(parsedPackId !== null ? { packId: parsedPackId } : { packId: null })
            },
            orderBy: { name: 'desc' },
            take: 1
        });

        let nextName = 'G1';
        if (existingGroups.length > 0) {
            const lastGroup = existingGroups[0];
            const lastNum = parseInt(lastGroup.name.replace('G', ''));
            nextName = `G${isNaN(lastNum) ? (existingGroups.length + 1) : (lastNum + 1)}`;
        }

        const newGroup = await prisma.group.create({
            data: {
                name: nextName,
                levelId: parsedLevelId,
                packId: parsedPackId,
                capacity: 10
            },
            include: { pack: true }
        });

        const packLabel = newGroup.pack?.name ? ` (${newGroup.pack.name})` : '';
        res.status(201).json({
            status: 'success',
            message: `Groupe ${nextName}${packLabel} créé avec succès`,
            data: newGroup
        });
    } catch (error) {
        console.error('Create Group error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création du groupe' });
    }
};

export const getLevelById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de niveau invalide' });
        }

        const levelData = await prisma.level.findUnique({
            where: { id: parsedId },
            include: {
                groups: {
                    include: {
                        pack: true,
                        students: {
                            select: { id: true, fullName: true, email: true }
                        },
                        specializations: {
                            include: {
                                trainer: {
                                    select: { id: true, fullName: true, email: true }
                                }
                            }
                        }
                    }
                },
                courses: true
            }
        });

        if (!levelData) {
            return res.status(404).json({ status: 'error', message: 'Niveau non trouvé' });
        }

        res.status(200).json({ status: 'success', data: levelData });
    } catch (error) {
        console.error('Get Level by ID error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération du niveau' });
    }
};

export const deleteGroup = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de groupe invalide' });
        }

        const group = await prisma.group.findUnique({
            where: { id: parsedId },
            include: { _count: { select: { students: true } } }
        });

        if (!group) {
            return res.status(404).json({ status: 'error', message: 'Groupe non trouvé' });
        }

        if (group._count.students > 0) {
            return res.status(400).json({ status: 'error', message: 'Impossible de supprimer un groupe contenant des étudiants' });
        }

        await prisma.group.delete({ where: { id: parsedId } });

        res.status(200).json({ status: 'success', message: 'Groupe supprimé avec succès' });
    } catch (error) {
        console.error('Delete Group error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la suppression du groupe' });
    }
};

// Compatibility wrapper (if needed by frontend still pointing to /classes)
export const getAllClasses = getAllLevels;
export const getClassById = getLevelById;
export const createClass = async (req: Request, res: Response) => {
    // Repurpose: In the new UI "Creating a class" might mean adding a group to a level
    return createGroup(req, res);
};
