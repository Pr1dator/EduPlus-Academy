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
        const { levelId, packId, isIndividual: bodyIsIndividual } = req.body;

        if (!levelId) {
            return res.status(400).json({ status: 'error', message: 'ID de niveau requis' });
        }

        const parsedLevelId = parseInt(levelId.toString());
        const parsedPackId = packId ? parseInt(packId.toString()) : null;
        const wantsIndividual = Boolean(bodyIsIndividual);

        if (wantsIndividual) {
            const existingIndividual = await prisma.group.findMany({
                where: {
                    levelId: parsedLevelId,
                    isIndividual: true,
                    ...(parsedPackId !== null ? { packId: parsedPackId } : { packId: null })
                },
                select: { name: true }
            });

            let maxSolo = 0;
            for (const g of existingIndividual) {
                const m = /^SOLO(\d+)$/i.exec(g.name);
                if (m) maxSolo = Math.max(maxSolo, parseInt(m[1], 10));
            }
            const nextName = `SOLO${maxSolo + 1}`;

            const newGroup = await prisma.group.create({
                data: {
                    name: nextName,
                    levelId: parsedLevelId,
                    packId: parsedPackId,
                    capacity: 1,
                    isIndividual: true,
                    currentCount: 0
                },
                include: { pack: true }
            });

            const packLabel = newGroup.pack?.name ? ` (${newGroup.pack.name})` : '';
            res.status(201).json({
                status: 'success',
                message: `Groupe individuel ${nextName}${packLabel} créé (1 place)`,
                data: newGroup
            });
            return;
        }

        // Shared cohort groups — only consider non-individual groups for G1, G2, … numbering
        const existingGroups = await prisma.group.findMany({
            where: {
                levelId: parsedLevelId,
                isIndividual: false,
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
                capacity: 10,
                isIndividual: false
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

        // Format groups to match frontend expectations for a trainer property
        const formattedGroups = levelData.groups.map(g => ({
            ...g,
            trainer: g.specializations[0]?.trainer || null
        }));

        res.status(200).json({ status: 'success', data: { ...levelData, groups: formattedGroups } });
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

export const createLevel = async (req: Request, res: Response) => {
    try {
        const { name, category, order } = req.body;
        if (!name || !category) {
            return res.status(400).json({ status: 'error', message: 'Nom et catégorie requis' });
        }
        const newLevel = await prisma.level.create({
            data: { name, category, order: order || 0 }
        });
        res.status(201).json({ status: 'success', data: newLevel });
    } catch (error) {
        console.error('Create Level error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création du niveau' });
    }
};

export const updateLevel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, category, order } = req.body;
        const updatedLevel = await prisma.level.update({
            where: { id: parseInt(id as string) },
            data: { name, category, order }
        });
        res.status(200).json({ status: 'success', data: updatedLevel });
    } catch (error) {
        console.error('Update Level error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la mise à jour du niveau' });
    }
};

export const deleteLevel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const level = await prisma.level.findUnique({
            where: { id: parseInt(id as string) },
            include: { groups: true, courses: true }
        });
        if (!level) return res.status(404).json({ status: 'error', message: 'Niveau non trouvé' });
        
        if (level.groups.length > 0) {
            return res.status(400).json({ status: 'error', message: "Impossible de supprimer un niveau avec des groupes. Supprimez les groupes d'abord." });
        }
        if (level.courses.length > 0) {
            return res.status(400).json({ status: 'error', message: 'Impossible de supprimer un niveau associé à des cours.' });
        }
        
        await prisma.level.delete({ where: { id: parseInt(id as string) } });
        res.status(200).json({ status: 'success', message: 'Niveau supprimé avec succès' });
    } catch (error) {
        console.error('Delete Level error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la suppression du niveau' });
    }
};

export const assignTrainerToGroup = async (req: Request, res: Response) => {
    try {
        const { groupId, trainerId } = req.body;
        if (!groupId || !trainerId) {
            return res.status(400).json({ status: 'error', message: 'Group ID and Trainer ID are required' });
        }

        const parsedGroupId = parseInt(groupId.toString());
        const parsedTrainerId = parseInt(trainerId.toString());

        const groupMeta = await prisma.group.findUnique({
            where: { id: parsedGroupId },
            include: { level: true, pack: true }
        });

        if (!groupMeta) {
            return res.status(404).json({ status: 'error', message: 'Groupe introuvable' });
        }

        const isLanguageGroup =
            groupMeta.level.category === 'Language' ||
            groupMeta.pack?.category === 'Language';

        // Match the same specialization model as the user modal (one spec per matière or per langue)
        let specialization = await prisma.trainerSpecialization.findFirst({
            where: isLanguageGroup
                ? {
                    trainerId: parsedTrainerId,
                    language: groupMeta.level.name.split(' ')[0],
                    subject: null,
                    languageLevel: null
                }
                : {
                    trainerId: parsedTrainerId,
                    subject: groupMeta.pack?.name || null,
                    language: null,
                    languageLevel: null
                }
        });

        if (!specialization) {
            specialization = await prisma.trainerSpecialization.create({
                data: isLanguageGroup
                    ? {
                        trainerId: parsedTrainerId,
                        subject: null,
                        language: groupMeta.level.name.split(' ')[0],
                        languageLevel: null
                    }
                    : {
                        trainerId: parsedTrainerId,
                        subject: groupMeta.pack?.name || null,
                        language: null,
                        languageLevel: null
                    }
            });
        }

        const group = await prisma.group.update({
            where: { id: parsedGroupId },
            data: {
                specializations: {
                    connect: { id: specialization.id }
                }
            },
            include: {
                specializations: {
                    include: {
                        trainer: {
                            select: { id: true, fullName: true, email: true }
                        }
                    }
                }
            }
        });

        const formattedGroup = {
            ...group,
            trainer: group.specializations[0]?.trainer || null
        };

        res.status(200).json({ status: 'success', data: formattedGroup });
    } catch (error) {
        console.error('Assign trainer error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to assign trainer' });
    }
};

export const removeTrainerFromGroup = async (req: Request, res: Response) => {
    try {
        const { groupId } = req.params;
        if (!groupId) {
            return res.status(400).json({ status: 'error', message: 'Group ID is required' });
        }

        const parsedGroupId = parseInt(groupId.toString());

        // Disconnect all specializations from this group
        const group = await prisma.group.update({
            where: { id: parsedGroupId },
            data: {
                specializations: {
                    set: []
                }
            },
            include: {
                specializations: {
                    include: {
                        trainer: {
                            select: { id: true, fullName: true, email: true }
                        }
                    }
                }
            }
        });

        const formattedGroup = {
            ...group,
            trainer: group.specializations[0]?.trainer || null
        };

        res.status(200).json({ status: 'success', data: formattedGroup });
    } catch (error) {
        console.error('Remove trainer error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to remove trainer' });
    }
};

// Compatibility wrapper (if needed by frontend still pointing to /classes)
export const getAllClasses = getAllLevels;
export const getClassById = getLevelById;
export const createClass = async (req: Request, res: Response) => {
    // Repurpose: In the new UI "Creating a class" might mean adding a group to a level
    return createGroup(req, res);
};
