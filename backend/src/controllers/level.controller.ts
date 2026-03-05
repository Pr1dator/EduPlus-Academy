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
        const { levelId } = req.body;

        if (!levelId) {
            return res.status(400).json({ status: 'error', message: 'ID de niveau requis' });
        }

        const parsedLevelId = parseInt(levelId.toString());

        // Find existing groups to determine the next name (G1, G2...)
        const existingGroups = await prisma.group.findMany({
            where: { levelId: parsedLevelId },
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
                capacity: 10
            }
        });

        res.status(201).json({
            status: 'success',
            message: `Groupe ${nextName} créé avec succès`,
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

// Compatibility wrapper (if needed by frontend still pointing to /classes)
export const getAllClasses = getAllLevels;
export const getClassById = getLevelById;
export const createClass = async (req: Request, res: Response) => {
    // Repurpose: In the new UI "Creating a class" might mean adding a group to a level
    return createGroup(req, res);
};
