import { Router } from 'express';
import * as subscriptionController from '../controllers/subscription.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Subscriptions management (Admin Only)
router.get('/', authMiddleware, adminMiddleware, subscriptionController.getAllSubscriptions);
router.patch('/:id/status', authMiddleware, adminMiddleware, subscriptionController.updateSubscriptionStatus);

export default router;
