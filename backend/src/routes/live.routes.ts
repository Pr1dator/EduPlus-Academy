import { Router } from 'express';
import * as liveController from '../controllers/live.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/groups', liveController.getTrainerGroups);
router.get('/sessions', liveController.getSessions);
router.post('/sessions', liveController.createSession);
router.patch('/sessions/:id/start', liveController.startSession);
router.patch('/sessions/:id/end', liveController.endSession);
router.patch('/sessions/:id/recording', liveController.updateRecording);
router.delete('/sessions/:id', liveController.deleteSession);

export default router;
