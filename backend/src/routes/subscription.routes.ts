import { Router } from 'express';
import * as subscriptionController from '../controllers/subscription.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Subscriptions management
router.get('/', authMiddleware, adminMiddleware, subscriptionController.getAllSubscriptions);
router.post('/', authMiddleware, subscriptionController.addSubscription);
router.patch('/:id/status', authMiddleware, adminMiddleware, subscriptionController.updateSubscriptionStatus);
router.patch('/:id/proof', authMiddleware, subscriptionController.updatePaymentProof);
router.delete('/:id', authMiddleware, subscriptionController.deleteSubscription);

export default router;
