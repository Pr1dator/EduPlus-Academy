import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/public-stats', userController.getPublicStats);

// Protected routes
router.get('/profile', authMiddleware, userController.getProfile);
router.patch('/profile', authMiddleware, userController.updateProfile);
router.get('/student-stats', authMiddleware, userController.getStudentStats);
router.get('/student-progression', authMiddleware, userController.getStudentProgression);
router.post('/change-password', authMiddleware, userController.changePassword);
router.get('/recommendations', authMiddleware, userController.getRecommendations);
router.get('/search', authMiddleware, userController.searchUsers);

// Admin-only user management
import { adminMiddleware } from '../middleware/auth.middleware';
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);
router.patch('/:id', authMiddleware, adminMiddleware, userController.adminUpdateUser);
router.delete('/:id', authMiddleware, adminMiddleware, userController.adminDeleteUser);

export default router;
