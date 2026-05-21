import prisma from './prisma';
import { assignUserToGroupForPack } from './groupAssignment';

/**
 * Activate subscriptions and assign user to groups.
 * Used by both Stripe webhook and session verification to avoid duplication.
 */
export const activateSubscriptions = async (userId: number, subscriptionIds: number[]) => {
    // Mark subscriptions as active
    await prisma.userSubscription.updateMany({
        where: { id: { in: subscriptionIds } },
        data: {
            status: 'ACTIVE',
            paymentMethod: 'STRIPE',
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
            console.error(`Group-assignment failed for user ${userId}, pack ${sub.packId}:`, err);
        }
    }
};
