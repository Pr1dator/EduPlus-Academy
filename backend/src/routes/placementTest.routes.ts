import { Router } from 'express';
import {
    getTests,
    getTestById,
    createTest,
    updateTest,
    addQuestion,
    deleteQuestion,
    getActiveTest,
    submitTest
} from '../controllers/placementTest.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Public routes (authenticated students)
router.get('/active', authMiddleware, getActiveTest);
router.post('/submit', authMiddleware, submitTest);

// Admin routes
router.get('/', authMiddleware, adminMiddleware, getTests);
router.get('/:id', authMiddleware, adminMiddleware, getTestById);
router.post('/', authMiddleware, adminMiddleware, createTest);
router.patch('/:id', authMiddleware, adminMiddleware, updateTest);
router.post('/:testId/questions', authMiddleware, adminMiddleware, addQuestion);
router.delete('/questions/:id', authMiddleware, adminMiddleware, deleteQuestion);

export default router;
