import { Router } from 'express';
import * as classController from '../controllers/level.controller';

const router = Router();

router.post('/', classController.createClass);
router.post('/groups', classController.createGroup);
router.get('/', classController.getAllClasses);
router.get('/levels', classController.getAllLevels);
router.get('/:id', classController.getClassById);

export default router;
