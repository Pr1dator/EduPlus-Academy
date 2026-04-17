import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import * as gamificationController from '../controllers/gamification.controller';

const router = Router();

router.get('/profile', authMiddleware, gamificationController.getProfile);
router.get('/leaderboard', authMiddleware, gamificationController.getLeaderboardData);

export default router;
