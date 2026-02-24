import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Dashboard Stats (Admin Only)
router.get('/stats', authMiddleware, adminMiddleware, adminController.getDashboardStats);

export default router;
