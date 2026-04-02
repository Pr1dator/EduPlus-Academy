import { Router } from 'express';
import * as courseController from '../controllers/course.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/meta/all', authMiddleware, courseController.getCourseMetadata);
router.post('/', authMiddleware, courseController.createCourse);
router.get('/', authMiddleware, courseController.getCourses);
router.post('/lessons/:lessonId/toggle-complete', authMiddleware, courseController.toggleLessonComplete);
router.get('/:id/progress', authMiddleware, courseController.getCourseProgress);
router.get('/:id', authMiddleware, courseController.getCourseById);
router.put('/:id', authMiddleware, courseController.updateCourse);
router.delete('/:id', authMiddleware, courseController.deleteCourse);

export default router;
