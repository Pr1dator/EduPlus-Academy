import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import prisma from './lib/prisma';

let io: SocketIOServer;

export const initSocket = (server: HttpServer) => {
    io = new SocketIOServer(server, {
        cors: {
            origin: process.env.VITE_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Authentication middleware
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error('Authentication token is required'));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
            (socket as any).user = decoded; // Attach user payload to socket
            next();
        } catch (error) {
            return next(new Error('Invalid token'));
        }
    });

    io.on('connection', async (socket: Socket) => {
        const user = (socket as any).user;
        const userId = user?.userId;
        const role = user?.role;

        if (userId) {
            // Join a personal room
            socket.join(`user_${userId}`);

            // Join a role-based room
            if (role) {
                socket.join(`role_${role}`);
            }

            // JOIN GRANULAR ROOMS (Groups & Packs)
            try {
                if (role === 'STUDENT') {
                    // Fetch groups and active packs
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
                        studentData.groups.forEach((g: { id: number }) => {
                            socket.join(`group_${g.id}`);
                        });
                        studentData.subscriptions.forEach((s: { packId: number }) => {
                            socket.join(`pack_${s.packId}`);
                        });
                    }
                } else if (role === 'TRAINER') {
                    // Trainers join rooms for groups they teach
                    const specializations = await prisma.trainerSpecialization.findMany({
                        where: { trainerId: userId },
                        include: { groups: { select: { id: true } } }
                    });
                    
                    const groupIds = new Set<number>();
                    specializations.forEach((spec: any) => {
                        spec.groups.forEach((g: any) => groupIds.add(g.id));
                    });
                    
                    groupIds.forEach(id => {
                        socket.join(`group_${id}`);
                    });
                }
            } catch (err) {
                console.error(`Error joining rooms for user ${userId}:`, err);
            }

            console.log(`Socket connected: User ${userId} (${role}) - Joined personal, role, group, and pack rooms.`);

            // Typing indicators relay
            socket.on('typing_start', ({ conversationId, participantIds, senderName }) => {
                if (Array.isArray(participantIds)) {
                    participantIds.forEach(id => {
                        if (id !== userId) {
                            socket.to(`user_${id}`).emit('typing_start', { conversationId, senderName });
                        }
                    });
                }
            });

            socket.on('typing_end', ({ conversationId, participantIds, senderName }) => {
                if (Array.isArray(participantIds)) {
                    participantIds.forEach(id => {
                        if (id !== userId) {
                            socket.to(`user_${id}`).emit('typing_end', { conversationId, senderName });
                        }
                    });
                }
            });
        }

        socket.on('disconnect', () => {
            console.log(`Socket disconnected: User ${userId} - Socket ID: ${socket.id}`);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};
