// Force TS Update
import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { getIO } from '../socket';

// ─── Helper: auto-create CLASS conversations for user's groups ───
// ─── Helper: auto-create CLASS conversations for user's groups ───
const ensureGroupConversations = async (userId: number, role: string) => {
    let groupIds: number[] = [];

    if (role === 'STUDENT') {
        const groups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            select: { id: true }
        });
        groupIds = groups.map(g => g.id);
    } else if (role === 'TRAINER') {
        const specs = await prisma.trainerSpecialization.findMany({
            where: { trainerId: userId },
            include: { groups: { select: { id: true } } }
        });
        groupIds = specs.flatMap(s => s.groups.map(g => g.id));
    }

    const uniqueGroupIds = [...new Set(groupIds)];
    if (uniqueGroupIds.length === 0) return;

    for (const gId of uniqueGroupIds) {
        // Find existing conversation for this group
        const conversation = await prisma.conversation.findUnique({
            where: { groupId: gId },
            include: {
                participants: {
                    select: { userId: true }
                }
            }
        });

        if (conversation) {
            // Check if current user is already a participant
            const isParticipant = conversation.participants.some(p => p.userId === userId);
            
            if (!isParticipant) {
                // Add missing user to existing conversation
                console.log(`Adding user ${userId} to existing group conversation ${conversation.id}`);
                await prisma.conversationParticipant.create({
                    data: {
                        userId: userId,
                        conversationId: conversation.id
                    }
                }).catch((err: any) => {
                    // Ignore race condition where participant was just added
                    if (!err.message?.includes('Unique constraint')) {
                        console.error('Add participant error:', err);
                    }
                });
            }
            continue;
        }

        // If no conversation exists, create it with all current group members
        const group = await prisma.group.findUnique({
            where: { id: gId },
            include: {
                level: true,
                pack: true,
                students: { select: { id: true } },
                specializations: {
                    include: { trainer: { select: { id: true } } }
                }
            }
        });

        if (!group) continue;

        const participantIds = new Set<number>([
            ...group.students.map(s => s.id),
            ...group.specializations.map(s => s.trainer.id)
        ]);

        // Create conversation only if there are participants
        if (participantIds.size === 0) continue;

        try {
            await prisma.conversation.create({
                data: {
                    name: `${group.level.name} - ${group.name}${group.pack ? ` (${group.pack.name})` : ''}`,
                    type: 'CLASS',
                    groupId: gId,
                    participants: {
                        create: Array.from(participantIds).map(uid => ({ userId: uid }))
                    }
                }
            });
            console.log(`Created new class conversation for group ${gId}`);
        } catch (err: any) {
            // Ignore unique constraint violations (race condition)
            if (!err.message?.includes('Unique constraint')) {
                console.error('Auto-create conversation error:', err);
            }
        }
    }
};

// ─── Helper: Emit current unread count to a user ───
const emitUnreadCountUpdate = async (userId: number) => {
    try {
        const participants = await prisma.conversationParticipant.findMany({
            where: { userId },
            select: { conversationId: true, lastReadAt: true }
        });

        let totalUnread = 0;
        for (const p of participants) {
            const unreadInConv = await prisma.message.count({
                where: {
                    conversationId: p.conversationId,
                    createdAt: { gt: p.lastReadAt || new Date(0) },
                    senderId: { not: userId }
                }
            });
            totalUnread += unreadInConv;
        }

        const io = getIO();
        io.to(`user_${userId}`).emit('unread_count_update', { unread: totalUnread });
    } catch (err) {
        console.error('Error emitting unread count update:', err);
    }
};

// ─── Send message (text, voice, file) ───
export const sendMessage = async (req: AuthRequest, res: Response) => {
    try {
        const { content, conversationId, type, fileUrl } = req.body;
        const senderId = req.user?.userId;
        const msgType = type || 'TEXT';

        if (!conversationId || !senderId) {
            return res.status(400).json({ status: 'error', message: 'ID de conversation requis' });
        }

        if (msgType === 'TEXT' && (!content || !content.trim())) {
            return res.status(400).json({ status: 'error', message: 'Contenu requis' });
        }

        if ((msgType === 'VOICE' || msgType === 'FILE') && !fileUrl) {
            return res.status(400).json({ status: 'error', message: 'Fichier requis' });
        }

        const message = await prisma.message.create({
            data: {
                content: content || '',
                type: msgType,
                fileUrl: fileUrl || null,
                conversationId: parseInt(conversationId.toString()),
                senderId,
            },
            include: {
                sender: { select: { id: true, fullName: true, role: true } }
            }
        });

        await prisma.conversation.update({
            where: { id: parseInt(conversationId.toString()) },
            data: { updatedAt: new Date() }
        });

        // Update lastReadAt for the sender in this conversation
        await prisma.conversationParticipant.updateMany({
            where: { conversationId: parseInt(conversationId.toString()), userId: senderId },
            data: { lastReadAt: new Date() }
        });

        // Trigger update for sender's sidebar immediately
        emitUnreadCountUpdate(senderId);

        const participants = await prisma.conversationParticipant.findMany({
            where: { conversationId: message.conversationId },
            select: { userId: true }
        });

        try {
            const io = getIO();
            participants.forEach(p => {
                io.to(`user_${p.userId}`).emit('new_message', message);
            });
        } catch (socketErr) {
            console.error('Socket emission error:', socketErr);
        }

        res.status(201).json({ status: 'success', data: message });
    } catch (error) {
        console.error('Send Message error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de l\'envoi du message' });
    }
};

// ─── Get user conversations (auto-creates class groups) ───
export const getUserConversations = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;
        if (!userId || !role) return res.status(401).json({ status: 'error', message: 'Non autorisé' });

        await ensureGroupConversations(userId, role);

        const conversations = await prisma.conversation.findMany({
            where: {
                participants: { some: { userId } }
            },
            include: {
                participants: {
                    include: {
                        user: { select: { id: true, fullName: true, role: true } }
                    }
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: {
                        sender: { select: { id: true, fullName: true } }
                    }
                },
                group: {
                    include: { level: true, pack: true, _count: { select: { students: true } } }
                }
            },
            orderBy: { updatedAt: 'desc' }
        });

        // Add unread count for each conversation
        const enhancedConversations = await Promise.all(
            conversations.map(async (conv) => {
                const participant = conv.participants.find(p => p.userId === userId);
                const lastReadAt = participant?.lastReadAt || new Date(0);

                const unreadCount = await prisma.message.count({
                    where: {
                        conversationId: conv.id,
                        senderId: { not: userId },
                        createdAt: { gt: lastReadAt }
                    }
                });

                return { ...conv, unreadCount };
            })
        );

        res.status(200).json({ status: 'success', data: enhancedConversations });
    } catch (error) {
        console.error('Get Conversations error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── Get messages for a conversation (and mark as read) ───
export const getConversationMessages = async (req: AuthRequest, res: Response) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;

        const parsedId = parseInt(conversationId as string);

        const messages = await prisma.message.findMany({
            where: { conversationId: parsedId },
            include: {
                sender: { select: { id: true, fullName: true, role: true } }
            },
            orderBy: { createdAt: 'asc' }
        });

        // Update lastReadAt for the current user in this conversation
        if (userId) {
            await prisma.conversationParticipant.updateMany({
                where: { conversationId: parsedId, userId },
                data: { lastReadAt: new Date() }
            });
            // Update sidebar badge immediately
            emitUnreadCountUpdate(userId);
        }

        res.status(200).json({ status: 'success', data: messages });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── Delete message ───
export const deleteMessage = async (req: AuthRequest, res: Response) => {
    try {
        const { messageId } = req.params;
        const userId = req.user?.userId;
        const userRole = req.user?.role;

        const parsedId = parseInt(messageId as string);

        // Find the message
        const message = await prisma.message.findUnique({
            where: { id: parsedId },
            include: {
                conversation: {
                    include: {
                        participants: {
                            select: { userId: true }
                        }
                    }
                }
            }
        });

        if (!message) {
            return res.status(404).json({ status: 'error', message: 'Message non trouvé' });
        }

        // Check if user can delete this message
        const isSender = message.senderId === userId;
        const isParticipant = message.conversation.participants.some(p => p.userId === userId);
        const isAdmin = userRole === 'ADMIN';

        if (!isSender && !isAdmin) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé à supprimer ce message' });
        }

        if (!isParticipant && !isAdmin) {
            return res.status(403).json({ status: 'error', message: 'Vous ne faites pas partie de cette conversation' });
        }

        // Delete the message
        await prisma.message.delete({
            where: { id: parsedId }
        });

        // Notify other participants about message deletion
        try {
            const io = getIO();
            message.conversation.participants.forEach(p => {
                io.to(`user_${p.userId}`).emit('message_deleted', { messageId: parsedId, conversationId: message.conversationId });
            });
        } catch (socketErr) {
            console.error('Socket emission error:', socketErr);
        }

        res.status(200).json({ status: 'success', message: 'Message supprimé avec succès' });
    } catch (error) {
        console.error('Delete Message error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la suppression du message' });
    }
};

// ─── Get conversation participants ───
export const getConversationParticipants = async (req: AuthRequest, res: Response) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;

        const parsedId = parseInt(conversationId as string);

        // Verify user is part of this conversation
        const participant = await prisma.conversationParticipant.findFirst({
            where: { conversationId: parsedId, userId }
        });

        if (!participant) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé à voir cette conversation' });
        }

        const participants = await prisma.conversationParticipant.findMany({
            where: { conversationId: parsedId },
            include: {
                user: { select: { id: true, fullName: true, role: true } }
            },
            orderBy: { joinedAt: 'asc' }
        });

        const participantUsers = participants.map(p => p.user);

        res.status(200).json({ status: 'success', data: participantUsers });
    } catch (error) {
        console.error('Get conversation participants error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des participants' });
    }
};

// ─── Get total unread messages count ───
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ status: 'error', message: 'Non autorisé' });

        // Find all conversations the user is part of
        const participants = await prisma.conversationParticipant.findMany({
            where: { userId },
            select: { conversationId: true, lastReadAt: true }
        });

        let totalUnread = 0;

        for (const p of participants) {
            const unreadInConv = await prisma.message.count({
                where: {
                    conversationId: p.conversationId,
                    createdAt: { gt: p.lastReadAt },
                    senderId: { not: userId } // don't count own messages
                }
            });
            totalUnread += unreadInConv;
        }

        res.status(200).json({ status: 'success', data: { unread: totalUnread } });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération du nombre de messages non lus' });
    }
};

// ─── Create conversation (role-restricted for groups) ───
export const createConversation = async (req: AuthRequest, res: Response) => {
    try {
        const { participantIds, name, type } = req.body;
        const currentUserId = req.user?.userId;
        const role = req.user?.role;

        if (!currentUserId || !participantIds || !Array.isArray(participantIds)) {
            return res.status(400).json({ status: 'error', message: 'Participants requis' });
        }

        // Students cannot create GROUP conversations
        if (type === 'GROUP' && role === 'STUDENT') {
            return res.status(403).json({ status: 'error', message: 'Seuls les formateurs peuvent créer des groupes de discussion' });
        }

        const allParticipants = Array.from(new Set([...participantIds, currentUserId]));

        // Prevent DM duplicates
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
                name: name || null,
                type: type || 'GROUP',
                participants: {
                    create: allParticipants.map(id => ({ userId: id }))
                }
            }
        });

        res.status(201).json({ status: 'success', data: conversation });
    } catch (error) {
        console.error('Create Conversation error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── Get colleagues (users in same groups) ───
export const getColleagues = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const role = req.user?.role;
        if (!userId) return res.status(401).json({ status: 'error', message: 'Non autorisé' });

        const colleagues: Array<{ id: number; fullName: string; role: string }> = [];
        const seen = new Set<number>();

        if (role === 'STUDENT') {
            const groups = await prisma.group.findMany({
                where: { students: { some: { id: userId } } },
                include: {
                    students: { select: { id: true, fullName: true, role: true } },
                    specializations: {
                        include: { trainer: { select: { id: true, fullName: true, role: true } } }
                    }
                }
            });

            for (const g of groups) {
                for (const s of g.students) {
                    if (s.id !== userId && !seen.has(s.id)) {
                        seen.add(s.id);
                        colleagues.push(s);
                    }
                }
                for (const spec of g.specializations) {
                    if (spec.trainer.id !== userId && !seen.has(spec.trainer.id)) {
                        seen.add(spec.trainer.id);
                        colleagues.push(spec.trainer);
                    }
                }
            }
        } else if (role === 'TRAINER') {
            const specs = await prisma.trainerSpecialization.findMany({
                where: { trainerId: userId },
                include: {
                    groups: {
                        include: {
                            students: { select: { id: true, fullName: true, role: true } },
                            specializations: {
                                include: { trainer: { select: { id: true, fullName: true, role: true } } }
                            }
                        }
                    }
                }
            });

            for (const spec of specs) {
                for (const g of spec.groups) {
                    for (const s of g.students) {
                        if (s.id !== userId && !seen.has(s.id)) {
                            seen.add(s.id);
                            colleagues.push(s);
                        }
                    }
                    for (const sp of g.specializations) {
                        if (sp.trainer.id !== userId && !seen.has(sp.trainer.id)) {
                            seen.add(sp.trainer.id);
                            colleagues.push(sp.trainer);
                        }
                    }
                }
            }
        } else {
            const allUsers = await prisma.user.findMany({
                where: { id: { not: userId } },
                select: { id: true, fullName: true, role: true },
                take: 50
            });
            colleagues.push(...allUsers);
        }

        res.status(200).json({ status: 'success', data: colleagues });
    } catch (error) {
        console.error('Get colleagues error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};
