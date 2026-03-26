import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { getIO } from '../socket';

// ─── Reusable helper: create a notification programmatically ───
export const createSystemNotification = async (params: {
    title: string;
    message: string;
    target: 'ALL' | 'STUDENTS' | 'TRAINERS';
    type: 'ADMIN' | 'COURSE' | 'LIVE' | 'SYSTEM';
    sourceId?: number;
}) => {
    try {
        const notification = await prisma.notification.create({
            data: {
                title: params.title,
                message: params.message,
                target: params.target,
                type: params.type,
                sourceId: params.sourceId || null,
            },
        });

        try {
            const io = getIO();
            if (params.target === 'ALL') {
                io.emit('new_notification', notification);
            } else if (params.target === 'STUDENTS') {
                io.to('role_STUDENT').emit('new_notification', notification);
            } else if (params.target === 'TRAINERS') {
                io.to('role_TRAINER').emit('new_notification', notification);
            }
        } catch (socketErr) {
            console.error('Socket notification emission failed:', socketErr);
        }
    } catch (error) {
        console.error('System notification creation failed:', error);
    }
};

// ─── Admin: Create notification ───
export const createNotification = async (req: AuthRequest, res: Response) => {
    try {
        const { title, message, target } = req.body;

        if (!title || !message) {
            return res.status(400).json({ status: 'error', message: 'Titre et message requis' });
        }

        const validTargets = ['ALL', 'STUDENTS', 'TRAINERS'];
        if (target && !validTargets.includes(target)) {
            return res.status(400).json({ status: 'error', message: 'Cible invalide' });
        }

        const notification = await prisma.notification.create({
            data: {
                title,
                message,
                target: target || 'ALL',
                type: 'ADMIN',
            },
        });

        try {
            const io = getIO();
            if (notification.target === 'ALL') {
                io.emit('new_notification', notification);
            } else if (notification.target === 'STUDENTS') {
                io.to('role_STUDENT').emit('new_notification', notification);
            } else if (notification.target === 'TRAINERS') {
                io.to('role_TRAINER').emit('new_notification', notification);
            }
        } catch (socketErr) {
            console.error('Socket notification emission failed:', socketErr);
        }

        res.status(201).json({ status: 'success', data: notification });
    } catch (error) {
        console.error('Create notification error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de création de la notification' });
    }
};

// ─── Admin: List all notifications with read stats ───
export const listAllNotifications = async (_req: AuthRequest, res: Response) => {
    try {
        const notifications = await prisma.notification.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: { select: { reads: true } },
            },
        });

        const [studentCount, trainerCount] = await Promise.all([
            prisma.user.count({ where: { role: 'STUDENT' } }),
            prisma.user.count({ where: { role: 'TRAINER' } }),
        ]);

        const data = notifications.map((n) => {
            const { _count, ...rest } = n;
            let totalTarget = studentCount + trainerCount;
            if (n.target === 'STUDENTS') totalTarget = studentCount;
            if (n.target === 'TRAINERS') totalTarget = trainerCount;

            return {
                ...rest,
                readCount: _count.reads,
                totalTarget,
            };
        });

        res.json({ status: 'success', data });
    } catch (error) {
        console.error('List notifications error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de récupération des notifications' });
    }
};

// ─── Admin: Delete notification ───
export const deleteNotification = async (req: AuthRequest, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ status: 'error', message: 'ID invalide' });

        await prisma.notification.delete({ where: { id } });
        res.json({ status: 'success', message: 'Notification supprimée' });
    } catch (error) {
        console.error('Delete notification error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de suppression' });
    }
};

// ─── User: Get my notifications ───
export const getMyNotifications = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const role = req.user!.role;

        // Students must be verified to see notifications
        if (role === 'STUDENT') {
            const student = await prisma.user.findUnique({
                where: { id: userId },
                select: { isVerified: true, isPaymentVerified: true },
            });
            if (!student?.isVerified || !student?.isPaymentVerified) {
                return res.json({ status: 'success', data: [] });
            }
        }

        const targetFilter = role === 'STUDENT'
            ? ['ALL', 'STUDENTS']
            : role === 'TRAINER'
                ? ['ALL', 'TRAINERS']
                : ['ALL', 'STUDENTS', 'TRAINERS'];

        const notifications = await prisma.notification.findMany({
            where: { target: { in: targetFilter } },
            orderBy: { createdAt: 'desc' },
            include: {
                reads: {
                    where: { userId },
                    select: { id: true, readAt: true },
                },
            },
        });

        const data = notifications.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            target: n.target,
            type: n.type,
            sourceId: n.sourceId,
            createdAt: n.createdAt,
            isRead: n.reads.length > 0,
            readAt: n.reads[0]?.readAt || null,
        }));

        res.json({ status: 'success', data });
    } catch (error) {
        console.error('Get my notifications error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de récupération' });
    }
};

// ─── User: Get unread count ───
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const role = req.user!.role;

        // Students must be verified to see notifications
        if (role === 'STUDENT') {
            const student = await prisma.user.findUnique({
                where: { id: userId },
                select: { isVerified: true, isPaymentVerified: true },
            });
            if (!student?.isVerified || !student?.isPaymentVerified) {
                return res.json({ status: 'success', data: { unread: 0 } });
            }
        }

        const targetFilter = role === 'STUDENT'
            ? ['ALL', 'STUDENTS']
            : role === 'TRAINER'
                ? ['ALL', 'TRAINERS']
                : ['ALL', 'STUDENTS', 'TRAINERS'];

        const totalCount = await prisma.notification.count({
            where: { target: { in: targetFilter } },
        });

        const readCount = await prisma.notificationRead.count({
            where: {
                userId,
                notification: { target: { in: targetFilter } },
            },
        });

        res.json({ status: 'success', data: { unread: totalCount - readCount } });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── User: Mark one as read ───
export const markAsRead = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const notificationId = parseInt(req.params.id as string);
        if (isNaN(notificationId)) return res.status(400).json({ status: 'error', message: 'ID invalide' });

        await prisma.notificationRead.upsert({
            where: { userId_notificationId: { userId, notificationId } },
            create: { userId, notificationId },
            update: {},
        });

        res.json({ status: 'success', message: 'Marquée comme lue' });
    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── User: Mark all as read ───
export const markAllAsRead = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const role = req.user!.role;

        const targetFilter = role === 'STUDENT'
            ? ['ALL', 'STUDENTS']
            : role === 'TRAINER'
                ? ['ALL', 'TRAINERS']
                : ['ALL', 'STUDENTS', 'TRAINERS'];

        const unreadNotifications = await prisma.notification.findMany({
            where: {
                target: { in: targetFilter },
                NOT: { reads: { some: { userId } } },
            },
            select: { id: true },
        });

        if (unreadNotifications.length > 0) {
            await prisma.notificationRead.createMany({
                data: unreadNotifications.map((n) => ({
                    userId,
                    notificationId: n.id,
                })),
                skipDuplicates: true,
            });
        }

        res.json({ status: 'success', message: 'Toutes marquées comme lues' });
    } catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};
