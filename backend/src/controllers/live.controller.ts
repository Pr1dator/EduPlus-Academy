import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import crypto from 'crypto';
import { createSystemNotification } from './notification.controller';

export const createSession = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const { groupId, title, scheduledAt, startInstantly } = req.body;

        if (!trainerId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        if (!groupId || !title) {
            return res.status(400).json({ status: 'error', message: 'groupId et title sont requis' });
        }

        const parsedGroupId = parseInt(groupId.toString());
        if (isNaN(parsedGroupId)) {
            return res.status(400).json({ status: 'error', message: 'groupId invalide' });
        }

        // Verify trainer has access to this group via specializations
        const hasAccess = await prisma.trainerSpecialization.findFirst({
            where: {
                trainerId,
                groups: { some: { id: parsedGroupId } }
            }
        });

        if (!hasAccess) {
            return res.status(403).json({ status: 'error', message: 'Vous n\'avez pas accès à ce groupe' });
        }

        // ── CONSTRAINT: trainer can only have one LIVE session at a time ──
        if (startInstantly) {
            const existingLive = await prisma.liveSession.findFirst({
                where: { trainerId, status: 'LIVE' },
                include: { group: { select: { name: true } } }
            });
            if (existingLive) {
                return res.status(409).json({
                    status: 'error',
                    message: `Vous avez déjà une session en direct en cours ("${existingLive.title}"). Terminez-la avant d'en lancer une nouvelle.`
                });
            }
        }

        const suffix = crypto.randomBytes(4).toString('hex');
        const roomName = `eduplus-g${parsedGroupId}-${suffix}`;

        const session = await prisma.liveSession.create({
            data: {
                title,
                roomName,
                groupId: parsedGroupId,
                trainerId,
                status: startInstantly ? 'LIVE' : 'SCHEDULED',
                scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
                startedAt: startInstantly ? new Date() : null
            },
            include: {
                group: { include: { level: true, pack: true } },
                trainer: { select: { id: true, fullName: true } }
            }
        });

        // Auto-notify students
        const trainerName = session.trainer?.fullName || 'un formateur';
        const groupLabel = session.group?.level?.name ? `${session.group.level.name}` : 'votre groupe';

        if (startInstantly) {
            createSystemNotification({
                title: '🔴 Session en direct maintenant !',
                message: `${trainerName} vient de lancer "${title}". Rejoignez la session en direct !`,
                target: 'GROUP',
                type: 'LIVE',
                sourceId: session.id,
                actorId: trainerId,
                groupId: session.groupId,
                packId: session.group?.packId || undefined
            });
        } else {
            const timeStr = session.scheduledAt ? new Date(session.scheduledAt).toLocaleString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                hour: '2-digit',
                minute: '2-digit'
            }) : 'bientôt';
            
            createSystemNotification({
                title: '🎥 Nouvelle session programmée',
                message: `${trainerName} a programmé "${title}" pour ${groupLabel}. Prévue pour ${timeStr}.`,
                target: 'GROUP',
                type: 'LIVE',
                sourceId: session.id,
                actorId: trainerId,
                groupId: session.groupId,
                packId: session.group?.packId || undefined
            });
        }

        res.status(201).json({ status: 'success', data: session });
    } catch (error) {
        console.error('Create session error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création de la session' });
    }
};

export const getSessions = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        let sessions;

        if (role === 'TRAINER') {
            sessions = await prisma.liveSession.findMany({
                where: { trainerId: userId },
                include: {
                    group: { include: { level: true, pack: true, _count: { select: { students: true } } } },
                    trainer: { select: { id: true, fullName: true } }
                },
                orderBy: { createdAt: 'desc' }
            });
        } else {
            // Fetch active subscriptions for the student
            const activeSubs = await prisma.userSubscription.findMany({
                where: {
                    userId,
                    status: 'ACTIVE'
                },
                select: { packId: true }
            });
            const activePackIds = activeSubs.map(s => s.packId);

            // Student: sessions from groups they belong to AND have an active subscription
            sessions = await prisma.liveSession.findMany({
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
                    trainer: { select: { id: true, fullName: true } }
                },
                orderBy: { createdAt: 'desc' }
            });
        }

        res.status(200).json({ status: 'success', data: sessions });
    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la récupération des sessions' });
    }
};

export const startSession = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const { id } = req.params;

        const sessionId = parseInt(id as string);
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        if (!session || session.trainerId !== trainerId) {
            return res.status(403).json({ status: 'error', message: 'Accès refusé' });
        }

        // ── CONSTRAINT: only one LIVE session at a time ──
        const existingLive = await prisma.liveSession.findFirst({
            where: { trainerId, status: 'LIVE', id: { not: sessionId } }
        });
        if (existingLive) {
            return res.status(409).json({
                status: 'error',
                message: 'Vous avez deja une session en direct en cours. Terminez-la avant d en lancer une nouvelle.'
            });
        }

        const updated = await prisma.liveSession.update({
            where: { id: sessionId },
            data: { status: 'LIVE', startedAt: new Date() },
            include: {
                group: { include: { level: true, pack: true } },
                trainer: { select: { id: true, fullName: true } }
            }
        });

        // Auto-notify students in this group that the session is now LIVE
        const liveTrainerName = updated.trainer?.fullName || 'Votre formateur';
        createSystemNotification({
            title: '🔴 Session en direct maintenant !',
            message: `${liveTrainerName} vient de lancer "${updated.title}". Rejoignez la session en direct !`,
            target: 'GROUP',
            type: 'LIVE',
            sourceId: updated.id,
            actorId: trainerId,
            groupId: updated.groupId,
            packId: updated.group?.packId || undefined,
        });

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('Start session error:', error);
        res.status(500).json({ status: 'error', message: 'Échec du démarrage' });
    }
};

export const endSession = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const { id } = req.params;

        const sessionId = parseInt(id as string);
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        if (!session || session.trainerId !== trainerId) {
            return res.status(403).json({ status: 'error', message: 'Accès refusé' });
        }

        const updated = await prisma.liveSession.update({
            where: { id: sessionId },
            data: { status: 'ENDED', endedAt: new Date() },
            include: {
                group: { include: { level: true, pack: true } },
                trainer: { select: { id: true, fullName: true } }
            }
        });

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('End session error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la fin de session' });
    }
};

export const updateRecording = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const { id } = req.params;
        const { recordingUrl } = req.body;

        const sessionId = parseInt(id as string);
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        if (!session || session.trainerId !== trainerId) {
            return res.status(403).json({ status: 'error', message: 'Accès refusé' });
        }

        const updated = await prisma.liveSession.update({
            where: { id: sessionId },
            data: { recordingUrl },
            include: {
                group: { include: { level: true, pack: true } },
                trainer: { select: { id: true, fullName: true } }
            }
        });

        // Notify students in this group that a recording is available
        const recTrainerName = updated.trainer?.fullName || 'Votre formateur';
        createSystemNotification({
            title: '🎬 Enregistrement disponible',
            message: `L'enregistrement de "${updated.title}" par ${recTrainerName} est maintenant disponible. Regardez le replay !`,
            target: 'GROUP',
            type: 'LIVE',
            sourceId: updated.id,
            actorId: trainerId,
            groupId: updated.groupId,
            packId: updated.group?.packId || undefined,
        });

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('Update recording error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la mise à jour' });
    }
};

export const deleteSession = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const { id } = req.params;

        const sessionId = parseInt(id as string);
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        if (!session || session.trainerId !== trainerId) {
            return res.status(403).json({ status: 'error', message: 'Accès refusé' });
        }

        await prisma.liveSession.delete({ where: { id: sessionId } });
        res.status(200).json({ status: 'success', message: 'Session supprimée' });
    } catch (error) {
        console.error('Delete session error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la suppression' });
    }
};

export const getTrainerGroups = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user?.userId;
        const role = req.user?.role;

        if (!trainerId || role !== 'TRAINER') {
            return res.status(403).json({ status: 'error', message: 'Accès réservé aux formateurs' });
        }

        const specializations = await prisma.trainerSpecialization.findMany({
            where: { trainerId },
            include: {
                groups: {
                    include: {
                        level: true,
                        pack: true,
                        _count: { select: { students: true } }
                    }
                }
            }
        });

        // Flatten unique groups
        const groupMap = new Map<number, any>();
        for (const spec of specializations) {
            for (const group of spec.groups) {
                if (!groupMap.has(group.id)) {
                    groupMap.set(group.id, {
                        ...group,
                        subject: spec.subject,
                        language: spec.language
                    });
                }
            }
        }

        res.status(200).json({ status: 'success', data: Array.from(groupMap.values()) });
    } catch (error) {
        console.error('Get trainer groups error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la récupération des groupes' });
    }
};
