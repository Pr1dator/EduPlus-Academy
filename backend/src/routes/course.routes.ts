import { Router } from 'express';
import * as courseController from '../controllers/course.controller';
import { authMiddleware, requireRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/meta/all', authMiddleware, courseController.getCourseMetadata);
router.post('/', authMiddleware, requireRoles('TRAINER', 'ADMIN'), courseController.createCourse);
router.get('/', authMiddleware, courseController.getCourses);
router.post('/lessons/:lessonId/toggle-complete', authMiddleware, courseController.toggleLessonComplete);
router.get('/:id/progress', authMiddleware, courseController.getCourseProgress);
router.get('/:id', authMiddleware, courseController.getCourseById);
router.patch('/:id/publish', authMiddleware, requireRoles('TRAINER', 'ADMIN'), courseController.togglePublish);
router.put('/:id', authMiddleware, requireRoles('TRAINER', 'ADMIN'), courseController.updateCourse);
router.delete('/:id', authMiddleware, requireRoles('TRAINER', 'ADMIN'), courseController.deleteCourse);

export default router;
