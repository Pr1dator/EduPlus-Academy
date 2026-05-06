import { Router } from 'express';
import * as aiChatController from '../controllers/aiChat.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import {
    aiChatRateLimiter,
    sanitizeInput,
    detectPromptInjection
} from '../middleware/aiSecurity.middleware';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// ─── Message IA (avec couches de sécurité complètes) ───
// Couche 1 : Rate limiting (20 msg/min par user)
// Couche 2 : Sanitisation des entrées (longueur, caractères dangereux)
// Couche 3 : Détection d'injection de prompt (patterns malveillants)
// Couche 4 : Prompt système renforcé (dans le controller)
// Couche 5 : Filtrage de la sortie du modèle (dans le controller)
router.post('/message',
    aiChatRateLimiter,
    sanitizeInput,
    detectPromptInjection,
    aiChatController.streamMessage
);

router.get('/history', aiChatController.getHistory);
router.delete('/history', aiChatController.clearHistory);
router.get('/courses', aiChatController.getMyCourses);

export default router;
