import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { getAvailableGroup } from '../lib/groupAssignment';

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

        if (!['PENDING', 'PAID', 'ACTIVE', 'REJECTED'].includes(status)) {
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
        const { packId, type } = req.body;
        const parsedPackId = parseInt(packId);

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        // Check if subscription already exists
        const existingSub = await prisma.userSubscription.findFirst({
            where: {
                userId,
                packId: parsedPackId,
                status: { in: ['ACTIVE', 'PENDING', 'PAID'] }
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
                status: 'PENDING'
            },
            include: {
                pack: true
            }
        });

        // Auto-assign student to a group for this pack
        const student = await prisma.user.findUnique({
            where: { id: userId },
            select: { selectedLevelId: true }
        });

        if (student?.selectedLevelId && subscription.pack && subscription.pack.category !== 'Language') {
            const alreadyInGroup = await prisma.group.findFirst({
                where: {
                    levelId: student.selectedLevelId,
                    packId: parsedPackId,
                    students: { some: { id: userId } }
                }
            });

            if (!alreadyInGroup) {
                const group = await getAvailableGroup(student.selectedLevelId, parsedPackId);
                await prisma.user.update({
                    where: { id: userId },
                    data: { groups: { connect: { id: group.id } } }
                });
                await prisma.group.update({
                    where: { id: group.id },
                    data: { currentCount: { increment: 1 } }
                });
            }
        }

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
