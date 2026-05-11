import { Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { assignUserToGroupForPack } from '../lib/groupAssignment';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_fake', {
    apiVersion: '2025-01-27.acacia' as any
});

export const confirmRibPayment = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { proofUrl } = req.body;

        if (!userId || !proofUrl) {
            return res.status(400).json({ status: 'error', message: 'Missing parameters' });
        }

        // Update subscriptions
        await prisma.userSubscription.updateMany({
            where: {
                userId,
                status: 'PENDING'
            },
            data: {
                paymentMethod: 'RIB',
                proofUrl
            }
        });

        // Auto-verify payment for student flow
        await prisma.user.update({
            where: { id: userId },
            data: { isPaymentVerified: true }
        });

        res.status(200).json({ status: 'success', message: 'Preuve envoyée avec succès' });
    } catch (error) {
        console.error('RIB Confirmation Error:', error);
        res.status(500).json({ status: 'error', message: 'Internal Server Error' });
    }
};

export const createStripeSession = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Non autorisé' });
        }

        const { subscriptionId } = req.body;

        const subscriptions = await prisma.userSubscription.findMany({
            where: {
                userId,
                id: subscriptionId ? parseInt(subscriptionId as string) : undefined,
                status: 'PENDING'
            },
            include: { pack: true }
        });

        if (subscriptions.length === 0) {
            return res.status(400).json({ status: 'error', message: 'Aucun abonnement en attente trouvé.' });
        }

        const TND_TO_EUR_RATE = 0.30; // 1 TND ≈ 0.30 EUR

        const lineItems = subscriptions.map(sub => ({
            price_data: {
                currency: 'eur',
                product_data: {
                    name: sub.pack.name,
                    description: `Abonnement ${sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe'} (Prix original: ${sub.price} TND)`,
                },
                unit_amount: Math.round(sub.price * TND_TO_EUR_RATE * 100), // convert to EUR cents
            },
            quantity: 1,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: lineItems,
            success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify?stripe=success&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify?stripe=cancel`,
            client_reference_id: userId.toString(),
            metadata: {
                subscriptionIds: subscriptions.map(s => s.id).join(',')
            }
        });

        res.status(200).json({
            status: 'success',
            data: { url: session.url }
        });
    } catch (error) {
        console.error('Stripe Session Error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la création de la session Stripe.' });
    }
};

export const stripeWebhook = async (req: Request, res: Response) => {
    const signature = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event: Stripe.Event;

    try {
        if (!webhookSecret) {
            console.error('Missing STRIPE_WEBHOOK_SECRET');
            return res.status(500).send('Webhook secret not configured');
        }

        if (!signature || Array.isArray(signature)) {
            return res.status(400).send('Missing Stripe signature');
        }

        const rawBody = req.body as Buffer;
        event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (err: any) {
        console.warn(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = parseInt(session.client_reference_id || '0');
        const subscriptionIdsStr = session.metadata?.subscriptionIds || '';
        const subscriptionIds = subscriptionIdsStr.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));

        if (userId && subscriptionIds.length > 0) {
            // Mark subscriptions as active
            await prisma.userSubscription.updateMany({
                where: {
                    id: { in: subscriptionIds }
                },
                data: {
                    status: 'ACTIVE',
                    paymentMethod: 'STRIPE',
                    stripeSessionId: session.id
                }
            });

            // Mark user as payment verified
            await prisma.user.update({
                where: { id: userId },
                data: { isPaymentVerified: true }
            });

            // Auto-assign user to groups for each activated subscription
            const activatedSubs = await prisma.userSubscription.findMany({
                where: { id: { in: subscriptionIds } },
                select: { packId: true }
            });
            for (const sub of activatedSubs) {
                try {
                    await assignUserToGroupForPack(userId, sub.packId);
                } catch (err) {
                    console.error(`Webhook group-assignment failed for user ${userId}, pack ${sub.packId}:`, err);
                }
            }
            console.log(`✅ Webhook processed. Activated subscriptions: ${subscriptionIdsStr}`);
        }
    }

    res.status(200).send('OK');
};

export const verifyStripeSession = async (req: AuthRequest, res: Response) => {
    try {
        const { session_id } = req.query;
        if (!session_id || typeof session_id !== 'string') {
            return res.status(400).json({ status: 'error', message: 'Missing session_id' });
        }

        const session = await stripe.checkout.sessions.retrieve(session_id);
        if (session.payment_status === 'paid') {
            const userId = parseInt(session.client_reference_id || '0');
            const subscriptionIdsStr = session.metadata?.subscriptionIds || '';
            const subscriptionIds = subscriptionIdsStr.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));

            if (userId && subscriptionIds.length > 0) {
                await prisma.userSubscription.updateMany({
                    where: { id: { in: subscriptionIds } },
                    data: {
                        status: 'ACTIVE',
                        paymentMethod: 'STRIPE',
                        stripeSessionId: session.id
                    }
                });

                await prisma.user.update({
                    where: { id: userId },
                    data: { isPaymentVerified: true }
                });

                // Auto-assign user to groups for each activated subscription
                const activatedSubs = await prisma.userSubscription.findMany({
                    where: { id: { in: subscriptionIds } },
                    select: { packId: true }
                });
                for (const sub of activatedSubs) {
                    try {
                        await assignUserToGroupForPack(userId, sub.packId);
                    } catch (err) {
                        console.error(`Verify-session group-assignment failed for user ${userId}, pack ${sub.packId}:`, err);
                    }
                }
            }
            return res.status(200).json({ status: 'success', message: 'Payment verified' });
        } else {
            return res.status(400).json({ status: 'error', message: 'Payment not completed' });
        }
    } catch (error) {
        console.error('Verify Session Error:', error);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
};
