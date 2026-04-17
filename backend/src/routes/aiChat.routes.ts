import { Router } from 'express';
import * as aiChatController from '../controllers/aiChat.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/message', aiChatController.streamMessage);
router.get('/history', aiChatController.getHistory);
router.delete('/history', aiChatController.clearHistory);
router.get('/courses', aiChatController.getMyCourses);

export default router;
