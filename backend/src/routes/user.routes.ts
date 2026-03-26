import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/profile', authMiddleware, userController.getProfile);
router.patch('/profile', authMiddleware, userController.updateProfile);
router.get('/student-stats', authMiddleware, userController.getStudentStats);
router.post('/change-password', authMiddleware, userController.changePassword);
router.get('/search', authMiddleware, userController.searchUsers);

// Admin-only user management
import { adminMiddleware } from '../middleware/auth.middleware';
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);
router.patch('/:id', authMiddleware, adminMiddleware, userController.adminUpdateUser);
router.delete('/:id', authMiddleware, adminMiddleware, userController.adminDeleteUser);

export default router;
