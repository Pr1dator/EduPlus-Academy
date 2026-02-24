import { Request, Response } from 'express';
import prisma from '../lib/prisma';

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
