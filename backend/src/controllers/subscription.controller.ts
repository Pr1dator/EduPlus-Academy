import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { assignUserToGroupForPack } from '../lib/groupAssignment';

export const getAllSubscriptions = async (req: Request, res: Response) => {
    try {
        const { status } = req.query;

        const subscriptions = await prisma.userSubscription.findMany({
            where: status ? { status: status as string } : undefined,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true
                    }
                },
                pack: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({ status: 'success', data: subscriptions });
    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch subscriptions' });
    }
};

export const updateSubscriptionStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['PENDING', 'ACTIVE', 'REJECTED'].includes(status)) {
            return res.status(400).json({ status: 'error', message: 'Invalid status' });
        }

        const subscription = await prisma.userSubscription.update({
            where: { id: parseInt(id as string) },
            data: { status },
            include: {
                user: true,
                pack: true
            }
        });

        // When admin activates a subscription, auto-assign the student to a group
        if (status === 'ACTIVE' && subscription.user && subscription.pack) {
            const userId = subscription.userId;
            const packId = subscription.packId;

            await prisma.user.update({
                where: { id: userId },
                data: { isPaymentVerified: true }
            });

            try {
                await assignUserToGroupForPack(userId, packId);
            } catch (err) {
                console.error(`Auto-group-assignment failed for user ${userId}, pack ${packId}:`, err);
            }
        }

        res.status(200).json({
            status: 'success',
            message: `Abonnement mis à jour en ${status}`,
            data: subscription
        });
    } catch (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update subscription' });
    }
};

export const addSubscription = async (req: any, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { packId, type, paymentMethod } = req.body;
        const parsedPackId = parseInt(packId);

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // Check if subscription already exists
        const existingSub = await prisma.userSubscription.findFirst({
            where: {
                userId,
                packId: parsedPackId,
                status: { in: ['ACTIVE', 'PENDING'] }
            }
        });

        if (existingSub) {
            return res.status(400).json({
                status: 'error',
                message: 'Vous êtes déjà abonné à ce pack ou avez une demande en cours.'
            });
        }

        // Price calculation logic (similar to registration)
        const basePrice = 150;
        const price = type === 'INDIVIDUAL' ? basePrice * 4 : basePrice;

        const subscription = await prisma.userSubscription.create({
            data: {
                userId,
                packId: parsedPackId,
                type: type || 'GROUP',
                price,
                status: 'PENDING',
                paymentMethod
            },
            include: {
                pack: true
            }
        });

        // Group assignment happens when admin activates the subscription (PENDING → ACTIVE)

        res.status(201).json({
            status: 'success',
            message: 'Demande d\'abonnement créée avec succès',
            data: subscription
        });
    } catch (error) {
        console.error('Add subscription error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to add subscription' });
    }
};

export const updatePaymentProof = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { paymentProof } = req.body;
        const userId = (req as any).user?.userId;

        if (!paymentProof) {
            return res.status(400).json({ status: 'error', message: 'Preuve de paiement requise' });
        }

        const subscription = await prisma.userSubscription.findUnique({
            where: { id: parseInt(id) }
        });

        if (!subscription) {
            return res.status(404).json({ status: 'error', message: 'Abonnement introuvable' });
        }

        // Only the owner can upload proof for their subscription
        if (subscription.userId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({ status: 'error', message: 'Action non autorisée' });
        }

        const updatedSubscription = await prisma.userSubscription.update({
            where: { id: parseInt(id) },
            data: { proofUrl: paymentProof }
        });

        res.json({
            status: 'success',
            message: 'Preuve de paiement ajoutée',
            data: updatedSubscription
        });
    } catch (error) {
        console.error('Update payment proof error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update payment proof' });
    }
};

export const deleteSubscription = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const role = req.user?.role;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const subscription = await prisma.userSubscription.findUnique({
            where: { id: parseInt(id) }
        });

        if (!subscription) {
            return res.status(404).json({ status: 'error', message: 'Subscription not found' });
        }

        // Only allow the user to delete their own subscription, unless they are an admin
        if (subscription.userId !== userId && role !== 'ADMIN') {
            return res.status(403).json({ status: 'error', message: 'Forbidden' });
        }

        await prisma.userSubscription.delete({
            where: { id: parseInt(id) }
        });

        res.status(200).json({ status: 'success', message: 'Abonnement annulé avec succès' });
    } catch (error) {
        console.error('Delete subscription error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete subscription' });
    }
};
