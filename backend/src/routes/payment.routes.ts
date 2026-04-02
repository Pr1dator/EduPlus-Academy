import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import {
    confirmRibPayment,
    createStripeSession,
    stripeWebhook,
    verifyStripeSession
} from '../controllers/payment.controller';

const router = Router();

router.post('/rib', authMiddleware as any, confirmRibPayment as any);
router.post('/create-checkout-session', authMiddleware as any, createStripeSession as any);
router.get('/verify-session', authMiddleware as any, verifyStripeSession as any);
router.post('/webhook', stripeWebhook as any);

export default router;
