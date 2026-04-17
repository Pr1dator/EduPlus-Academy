import { Router } from 'express';
import * as chatController from '../controllers/chat.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/conversations', chatController.getUserConversations);
router.post('/conversations', chatController.createConversation);
router.get('/conversations/:conversationId/messages', chatController.getConversationMessages);
router.get('/conversations/:conversationId/participants', chatController.getConversationParticipants);
router.delete('/messages/:messageId', chatController.deleteMessage);
router.post('/messages', chatController.sendMessage);
router.get('/colleagues', chatController.getColleagues);
router.get('/unread-count', chatController.getUnreadCount);

export default router;
