import { Router } from 'express';
import {
    getTests,
    getTestById,
    createTest,
    updateTest,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    deleteTest,
    importQuestions,
    getAvailability,
    getActiveTest,
    submitTest
} from '../controllers/placementTest.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Public routes (authenticated students)
router.get('/active', authMiddleware, getActiveTest);
router.get('/availability', authMiddleware, getAvailability);
router.post('/submit', authMiddleware, submitTest);

// Admin routes
router.get('/', authMiddleware, adminMiddleware, getTests);
router.get('/:id', authMiddleware, adminMiddleware, getTestById);
router.post('/', authMiddleware, adminMiddleware, createTest);
router.patch('/:id', authMiddleware, adminMiddleware, updateTest);
router.post('/:testId/questions', authMiddleware, adminMiddleware, addQuestion);
router.put('/questions/:id', authMiddleware, adminMiddleware, updateQuestion);
router.delete('/questions/:id', authMiddleware, adminMiddleware, deleteQuestion);
router.delete('/:id', authMiddleware, adminMiddleware, deleteTest);
router.post('/import/:testId', authMiddleware, adminMiddleware, importQuestions);

export default router;
