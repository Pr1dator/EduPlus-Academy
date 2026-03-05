import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const sendMessage = async (req: AuthRequest, res: Response) => {
    try {
        const { content, conversationId } = req.body;
        const senderId = req.user?.userId;

        if (!content || !conversationId || !senderId) {
            return res.status(400).json({ status: 'error', message: 'Contenu et ID de conversation sont requis' });
        }

        const message = await prisma.message.create({
            data: {
                content,
                conversationId: parseInt(conversationId),
                senderId,
            },
            include: {
                sender: {
                    select: { id: true, fullName: true, role: true }
                }
            }
        });

        // Update conversation's updatedAt
        await prisma.conversation.update({
            where: { id: parseInt(conversationId) },
            data: { updatedAt: new Date() }
        });

        res.status(201).json({ status: 'success', data: message });
    } catch (error) {
        console.error('Send Message error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de l\'envoi du message' });
    }
};

export const getUserConversations = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ status: 'error', message: 'Non autorisé' });

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                groups: { include: { level: true } },
                specializations: {
                    include: { groups: { include: { level: true } } }
                }
            }
        });

        if (!user) return res.status(404).json({ status: 'error', message: 'Utilisateur non trouvé' });

        const levelIds = [
            ...user.groups.map(g => g.levelId),
            ...user.specializations.flatMap(spec => spec.groups.map(g => g.levelId))
        ];

        const conversations = await prisma.conversation.findMany({
            where: {
                OR: [
                    { participants: { some: { userId } } },
                    { levelId: { in: Array.from(new Set(levelIds)) } }
                ]
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, fullName: true, role: true }
                        }
                    }
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                }
            },
            orderBy: { updatedAt: 'desc' }
        });

        res.status(200).json({ status: 'success', data: conversations });
    } catch (error) {
        console.error('Get User Conversations error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des conversations' });
    }
};

export const getConversationMessages = async (req: Request, res: Response) => {
    try {
        const { conversationId } = req.params;
        const messages = await prisma.message.findMany({
            where: { conversationId: parseInt(conversationId as string) },
            include: {
                sender: {
                    select: { id: true, fullName: true, role: true }
                }
            },
            orderBy: { createdAt: 'asc' }
        });
        res.status(200).json({ status: 'success', data: messages });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des messages' });
    }
};

export const createConversation = async (req: AuthRequest, res: Response) => {
    try {
        const { participantIds, name, type } = req.body;
        const currentUserId = req.user?.userId;

        if (!currentUserId || !participantIds || !Array.isArray(participantIds)) {
            return res.status(400).json({ status: 'error', message: 'Participants requis' });
        }

        const allParticipants = Array.from(new Set([...participantIds, currentUserId]));

        // Check if it's a direct message and already exists
        if (type === 'DIRECT' && allParticipants.length === 2) {
            const existing = await prisma.conversation.findFirst({
                where: {
                    type: 'DIRECT',
                    AND: [
                        { participants: { some: { userId: allParticipants[0] } } },
                        { participants: { some: { userId: allParticipants[1] } } }
                    ]
                }
            });
            if (existing) return res.status(200).json({ status: 'success', data: existing });
        }

        const conversation = await prisma.conversation.create({
            data: {
                name,
                type: type || 'GROUP',
                participants: {
                    create: allParticipants.map(id => ({ userId: id }))
                }
            }
        });

        res.status(201).json({ status: 'success', data: conversation });
    } catch (error) {
        console.error('Create Conversation error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la création de la conversation' });
    }
};
