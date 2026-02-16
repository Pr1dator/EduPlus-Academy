import { Router } from 'express';
import * as classController from '../controllers/class.controller';

const router = Router();

router.post('/', classController.createClass);
router.get('/', classController.getAllClasses);
router.get('/:id', classController.getClassById);

export default router;
