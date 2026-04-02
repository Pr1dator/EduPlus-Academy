import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// User routes (must be before :id routes)
router.get('/mine', authMiddleware, notificationController.getMyNotifications);
router.get('/unread-count', authMiddleware, notificationController.getUnreadCount);
router.patch('/read-all', authMiddleware, notificationController.markAllAsRead);
router.patch('/:id/read', authMiddleware, notificationController.markAsRead);
router.post('/:id/hide', authMiddleware, notificationController.hideNotification);
router.post('/:id/restore', authMiddleware, notificationController.restoreNotification);
// Admin routes
router.post('/', authMiddleware, adminMiddleware, notificationController.createNotification);
router.get('/', authMiddleware, adminMiddleware, notificationController.listAllNotifications);
router.delete('/:id', authMiddleware, adminMiddleware, notificationController.deleteNotification);

export default router;
