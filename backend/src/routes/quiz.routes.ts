import fs from 'fs';
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authMiddleware } from '../middleware/auth.middleware';
import {
    getTrainerQuizzes,
    getQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    generateFromPdf,
    getQuizAnalytics,
    getStudentQuizzes,
    getStudentCourseQuizzes,
    getStudentQuizDetail,
    submitQuiz,
    getAssignmentOptions,
    getPendingQuizReviews,
    reviewQuizAttempt,
} from '../controllers/quiz.controller';

const router = Router();

const uploadDir = 'uploads/tmp/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'quiz-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /pdf|doc|docx/;
        const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
        if (allowed.test(ext)) return cb(null, true);
        cb(new Error('Seuls les fichiers PDF et DOC sont autorisés'));
    },
});

// Student endpoints (must be before /:id to avoid route conflicts)
router.get('/student/list', authMiddleware, getStudentQuizzes);
router.get('/student/course/:courseId', authMiddleware, getStudentCourseQuizzes);
router.get('/student/:id', authMiddleware, getStudentQuizDetail);
router.post('/student/submit', authMiddleware, submitQuiz);

// Review endpoints (must be before /:id to avoid route conflicts)
router.get('/reviews/pending', authMiddleware, getPendingQuizReviews);
router.post('/reviews/:attemptId', authMiddleware, reviewQuizAttempt);

// Trainer endpoints
router.get('/options', authMiddleware, getAssignmentOptions);
router.get('/', authMiddleware, getTrainerQuizzes);
router.get('/:id/analytics', authMiddleware, getQuizAnalytics);
router.get('/:id', authMiddleware, getQuizById);
router.post('/', authMiddleware, createQuiz);
router.patch('/:id', authMiddleware, updateQuiz);
router.delete('/:id', authMiddleware, deleteQuiz);

// Questions
router.post('/:quizId/questions', authMiddleware, addQuestion);
router.put('/questions/:id', authMiddleware, updateQuestion);
router.delete('/questions/:id', authMiddleware, deleteQuestion);

// AI Generation
router.post('/:quizId/generate', authMiddleware, upload.single('file'), generateFromPdf);

export default router;
