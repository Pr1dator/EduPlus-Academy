import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const sendMessage = async (req: Request, res: Response) => {
    try {
        const { content, classId, senderId } = req.body;

        if (!content || !classId || !senderId) {
            return res.status(400).json({ status: 'error', message: 'Contenu, ID de classe et ID d\'expéditeur sont requis' });
        }

        const parsedClassId = parseInt(classId as string);
        const parsedSenderId = parseInt(senderId as string);

        if (isNaN(parsedClassId) || isNaN(parsedSenderId)) {
            return res.status(400).json({ status: 'error', message: 'IDs invalides' });
        }

        const message = await prisma.message.create({
            data: {
                content,
                classId: parsedClassId,
                senderId: parsedSenderId,
            },
            include: {
                sender: {
                    select: { fullName: true, role: true }
                }
            }
        });

        res.status(201).json({ status: 'success', data: message });
    } catch (error) {
        console.error('Send Message error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de l\'envoi du message' });
    }
};

export const getClassMessages = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;
        const parsedClassId = parseInt(classId as string);

        if (isNaN(parsedClassId)) {
            return res.status(400).json({ status: 'error', message: 'ID de classe invalide' });
        }

        const messages = await prisma.message.findMany({
            where: { classId: parsedClassId },
            include: {
                sender: {
                    select: { fullName: true, role: true }
                }
            },
            orderBy: { createdAt: 'asc' }
        });
        res.status(200).json({ status: 'success', data: messages });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération des messages' });
    }
};
