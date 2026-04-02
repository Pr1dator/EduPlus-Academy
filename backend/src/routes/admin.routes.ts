import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Dashboard Stats (Admin Only)
router.get('/stats', authMiddleware, adminMiddleware, adminController.getDashboardStats);
router.get('/bi', authMiddleware, adminMiddleware, adminController.getBIStats);
router.post('/users', authMiddleware, adminMiddleware, adminController.createUser);
router.patch('/users/:id/advanced', authMiddleware, adminMiddleware, adminController.advancedUpdateUser);

export default router;
