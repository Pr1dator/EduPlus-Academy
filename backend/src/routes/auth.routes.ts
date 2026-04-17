import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/send-code', authMiddleware as any, authController.sendCode as any);
router.post('/verify-code', authMiddleware as any, authController.verifyCode as any);

export default router;
