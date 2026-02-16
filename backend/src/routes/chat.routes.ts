import { Router } from 'express';
import * as chatController from '../controllers/chat.controller';

const router = Router();

router.post('/', chatController.sendMessage);
router.get('/:classId', chatController.getClassMessages);

export default router;
