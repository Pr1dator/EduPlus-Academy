import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';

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

    io.on('connection', (socket: Socket) => {
        const user = (socket as any).user;
        const userId = user?.userId;
        const role = user?.role;

        if (userId) {
            // Join a personal room for targeted notifications/messages
            socket.join(`user_${userId}`);

            // Join a role-based room (e.g., STUDENTS, TRAINERS, ADMINS)
            if (role) {
                socket.join(`role_${role}`);
            }

            console.log(`Socket connected: User ${userId} (${role}) - Socket ID: ${socket.id}`);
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
