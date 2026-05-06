import { Router } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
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
    submitTest,
    reviewPlacementTest,
    getPendingPlacementReviews,
} from '../controllers/placementTest.controller';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware';

const router = Router();

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'placement-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 30 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (ext === '.pdf') return cb(null, true);
        cb(new Error('Only PDF is allowed'));
    },
});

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
router.post('/import/:testId', authMiddleware, adminMiddleware, upload.single('file'), importQuestions);

// Review routes (admin only)
router.get('/reviews/pending', authMiddleware, adminMiddleware, getPendingPlacementReviews);
router.post('/reviews/:resultId', authMiddleware, adminMiddleware, reviewPlacementTest);

export default router;
