import { Router } from 'express';
import * as courseController from '../controllers/course.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/', courseController.createCourse);
router.get('/', authMiddleware, courseController.getCourses);
router.get('/:id', courseController.getCourseById);
router.put('/:id', courseController.updateCourse);
router.delete('/:id', courseController.deleteCourse);
router.get('/meta/all', courseController.getCourseMetadata);

export default router;
