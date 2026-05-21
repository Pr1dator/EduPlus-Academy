import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { getIO } from '../socket';
import { buildStudentCourseFilter } from '../lib/courseFilterUtils';

// ─── Reusable helper: create a notification programmatically ───
export const createSystemNotification = async (params: {
    title: string;
    message: string;
    target: 'ALL' | 'STUDENTS' | 'TRAINERS' | 'GROUP' | 'PACK';
    type: 'ADMIN' | 'COURSE' | 'LIVE' | 'SYSTEM';
    sourceId?: number;
    actorId?: number;
    groupId?: number;
    packId?: number;
}) => {
    try {
        const notification = await prisma.notification.create({
            data: {
                title: params.title,
                message: params.message,
                target: params.target,
                type: params.type,
                sourceId: params.sourceId || null,
                actorId: params.actorId || null,
                groupId: params.groupId || null,
                packId: params.packId || null,
            },
        });

        try {
            const io = getIO();
            if (params.target === 'ALL') {
                io.emit('new_notification', notification);
            } else if (params.target === 'STUDENTS') {
                // To avoid spamming students with irrelevant course notifications,
                // we do not broadcast broad COURSE notifications instantly.
                if (params.type !== 'COURSE') {
                    io.to('role_STUDENT').emit('new_notification', notification);
                }
            } else if (params.target === 'TRAINERS') {
                io.to('role_TRAINER').emit('new_notification', notification);
            } else if (params.target === 'GROUP' && params.groupId) {
                io.to(`group_${params.groupId}`).emit('new_notification', notification);
            } else if (params.target === 'PACK' && params.packId) {
                io.to(`pack_${params.packId}`).emit('new_notification', notification);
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
        const { title, message, target, groupId, packId } = req.body;

        if (!title || !message) {
            return res.status(400).json({ status: 'error', message: 'Titre et message requis' });
        }

        const validTargets = ['ALL', 'STUDENTS', 'TRAINERS', 'GROUP', 'PACK'];
        if (target && !validTargets.includes(target)) {
            return res.status(400).json({ status: 'error', message: 'Cible invalide' });
        }

        const notification = await prisma.notification.create({
            data: {
                title,
                message,
                target: target || 'ALL',
                type: 'ADMIN',
                groupId: groupId ? parseInt(groupId.toString()) : null,
                packId: packId ? parseInt(packId.toString()) : null,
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
            } else if (notification.target === 'GROUP' && notification.groupId) {
                io.to(`group_${notification.groupId}`).emit('new_notification', notification);
            } else if (notification.target === 'PACK' && notification.packId) {
                io.to(`pack_${notification.packId}`).emit('new_notification', notification);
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
            ? ['ALL', 'STUDENTS', 'GROUP', 'PACK']
            : role === 'TRAINER'
                ? ['ALL', 'TRAINERS', 'GROUP']
                : ['ALL', 'STUDENTS', 'TRAINERS', 'GROUP', 'PACK'];

        // For students/trainers, only show notifications for THEIR groups/packs
        let userGroupIds: number[] = [];
        let userPackIds: number[] = [];

        let accessibleCourseIds: number[] = [];

        if (role === 'STUDENT') {
            const studentData = await prisma.user.findUnique({
                where: { id: userId },
                include: {
                    groups: { select: { id: true } },
                    subscriptions: {
                        where: { status: 'ACTIVE' },
                        select: { packId: true }
                    }
                }
            });
            if (studentData) {
                userGroupIds = studentData.groups.map(g => g.id);
                userPackIds = studentData.subscriptions.map(s => s.packId);
            }

            // Find all courses this student is eligible for
            const { where: studentWhere } = await buildStudentCourseFilter(userId);
            const courses = await prisma.course.findMany({
                where: studentWhere,
                select: { id: true }
            });
            accessibleCourseIds = courses.map(c => c.id);

        } else if (role === 'TRAINER') {
            const specs = await prisma.trainerSpecialization.findMany({
                where: { trainerId: userId },
                include: { groups: { select: { id: true } } }
            });
            userGroupIds = Array.from(new Set(specs.flatMap(s => s.groups.map(g => g.id))));
        }

        const notificationWhere: any = {
            hidden: { none: { userId } },
            AND: [
                { OR: [ { actorId: { not: userId } }, { actorId: null } ] },
                {
                    OR: [
                { target: 'ALL' },
                { 
                    AND: [
                        { target: 'STUDENTS' },
                        { type: { not: 'COURSE' } }
                    ]
                },
                {
                    AND: [
                        { target: 'STUDENTS' },
                        { type: 'COURSE' },
                        { sourceId: { in: accessibleCourseIds } }
                    ]
                },
                { target: 'TRAINERS' },
                { 
                    AND: [
                        { target: 'GROUP' },
                        { groupId: { in: userGroupIds } }
                    ]
                },
                { 
                    AND: [
                        { target: 'PACK' },
                        { packId: { in: userPackIds } }
                    ]
                }
                    ]
                }
            ]
        };

        const notifications = await prisma.notification.findMany({
            where: notificationWhere,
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
            actorId: n.actorId,
            createdAt: n.createdAt,
            isRead: n.reads.length > 0,
            readAt: n.reads[0]?.readAt || null,
        }));

        res.json({ status: 'success', data });
    } catch (error) {
        console.error('Get my notifications error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch notifications' });
    }
};

// ─── User: Hide Notification ───
export const hideNotification = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const notificationId = parseInt(req.params.id as string);
        if (isNaN(notificationId)) return res.status(400).json({ status: 'error', message: 'ID invalide' });

        await prisma.notificationHidden.upsert({
            where: { userId_notificationId: { userId, notificationId } },
            create: { userId, notificationId },
            update: {}
        });

        res.json({ status: 'success', message: 'Notification masquée' });
    } catch (error) {
        console.error('Hide notification error:', error);
        res.status(500).json({ status: 'error', message: 'Échec du masquage de la notification' });
    }
};

// ─── User: Restore Notification ───
export const restoreNotification = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const notificationId = parseInt(req.params.id as string);
        if (isNaN(notificationId)) return res.status(400).json({ status: 'error', message: 'ID invalide' });

        await prisma.notificationHidden.deleteMany({
            where: { userId, notificationId }
        });

        res.json({ status: 'success', message: 'Notification restaurée' });
    } catch (error) {
        console.error('Restore notification error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la restauration de la notification' });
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
            ? ['ALL', 'STUDENTS', 'GROUP', 'PACK']
            : role === 'TRAINER'
                ? ['ALL', 'TRAINERS', 'GROUP']
                : ['ALL', 'STUDENTS', 'TRAINERS', 'GROUP', 'PACK'];

        let userGroupIds: number[] = [];
        let userPackIds: number[] = [];

        let accessibleCourseIds: number[] = [];

        if (role === 'STUDENT') {
            const studentData = await prisma.user.findUnique({
                where: { id: userId },
                include: {
                    groups: { select: { id: true } },
                    subscriptions: {
                        where: { status: 'ACTIVE' },
                        select: { packId: true }
                    }
                }
            });
            if (studentData) {
                userGroupIds = studentData.groups.map(g => g.id);
                userPackIds = studentData.subscriptions.map(s => s.packId);
            }

            // Find all courses this student is eligible for
            const { where: studentWhere } = await buildStudentCourseFilter(userId);
            const courses = await prisma.course.findMany({
                where: studentWhere,
                select: { id: true }
            });
            accessibleCourseIds = courses.map(c => c.id);

        } else if (role === 'TRAINER') {
            const specs = await prisma.trainerSpecialization.findMany({
                where: { trainerId: userId },
                include: { groups: { select: { id: true } } }
            });
            userGroupIds = Array.from(new Set(specs.flatMap(s => s.groups.map(g => g.id))));
        }

        const notificationWhere: any = {
            hidden: { none: { userId } },
            AND: [
                { OR: [ { actorId: { not: userId } }, { actorId: null } ] },
                {
                    OR: [
                { target: 'ALL' },
                { 
                    AND: [
                        { target: 'STUDENTS' },
                        { type: { not: 'COURSE' } }
                    ]
                },
                {
                    AND: [
                        { target: 'STUDENTS' },
                        { type: 'COURSE' },
                        { sourceId: { in: accessibleCourseIds } }
                    ]
                },
                { target: 'TRAINERS' },
                { 
                    AND: [
                        { target: 'GROUP' },
                        { groupId: { in: userGroupIds } }
                    ]
                },
                { 
                    AND: [
                        { target: 'PACK' },
                        { packId: { in: userPackIds } }
                    ]
                }
                    ]
                }
            ]
        };

        const unreadCount = await prisma.notification.count({
            where: {
                ...notificationWhere,
                reads: {
                    none: { userId }
                }
            }
        });

        res.json({ status: 'success', data: { unread: unreadCount } });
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

        // Fetch required data for notificationWhere logic
        let accessibleCourseIds: number[] = [];
        let userPackIds: number[] = [];
        let userGroupIds: number[] = [];

        if (role === 'STUDENT') {
            const subs = await prisma.userSubscription.findMany({
                where: { userId, status: 'ACTIVE' },
                select: { packId: true }
            });
            userPackIds = subs.map(s => s.packId);

            const groups = await prisma.group.findMany({
                where: { students: { some: { id: userId } } },
                select: { id: true }
            });
            userGroupIds = groups.map(g => g.id);

            // Use shared helper for consistent course accessibility logic
            const { where: studentWhere } = await buildStudentCourseFilter(userId);
            const courses = await prisma.course.findMany({
                where: studentWhere,
                select: { id: true }
            });
            accessibleCourseIds = courses.map(c => c.id);

        } else if (role === 'TRAINER') {
            const specs = await prisma.trainerSpecialization.findMany({
                where: { trainerId: userId },
                include: { groups: { select: { id: true } } }
            });
            userGroupIds = Array.from(new Set(specs.flatMap(s => s.groups.map(g => g.id))));
        }

        const notificationWhere: any = {
            hidden: { none: { userId } },
            AND: [
                { OR: [ { actorId: { not: userId } }, { actorId: null } ] },
                {
                    OR: [
                        { target: 'ALL' },
                        { 
                            AND: [
                                { target: 'STUDENTS' },
                                { type: { not: 'COURSE' } }
                            ]
                        },
                        {
                            AND: [
                                { target: 'STUDENTS' },
                                { type: 'COURSE' },
                                { sourceId: { in: accessibleCourseIds } }
                            ]
                        },
                        { target: 'TRAINERS' },
                        { 
                            AND: [
                                { target: 'GROUP' },
                                { groupId: { in: userGroupIds } }
                            ]
                        },
                        { 
                            AND: [
                                { target: 'PACK' },
                                { packId: { in: userPackIds } }
                            ]
                        }
                    ]
                }
            ]
        };

        const unreadNotifications = await prisma.notification.findMany({
            where: {
                ...notificationWhere,
                reads: {
                    none: { userId }
                }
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
