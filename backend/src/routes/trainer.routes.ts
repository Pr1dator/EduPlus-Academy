import { Router } from 'express';
import * as trainerController from '../controllers/trainer.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Middleware to ensure the user is a trainer (or admin)
const trainerOnly = (req: any, res: any, next: any) => {
    if (req.user?.role !== 'TRAINER' && req.user?.role !== 'ADMIN') {
        return res.status(403).json({ status: 'error', message: 'Accès réservé aux formateurs' });
    }
    next();
};

router.use(authMiddleware);
router.use(trainerOnly);

router.get('/stats', trainerController.getDashboardStats);
router.get('/students', trainerController.getStudentMonitoring);
router.get('/get-context', trainerController.getTrainerCourseContext);
router.get('/my-assignments', trainerController.getMyAssignments);
router.get('/groups/:groupId/students', trainerController.getGroupStudents);

export default router;
