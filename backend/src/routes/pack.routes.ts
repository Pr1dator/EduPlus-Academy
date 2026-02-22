import { Router } from 'express';
import * as packController from '../controllers/pack.controller';

const router = Router();

router.get('/', packController.getPacks);
router.get('/:id', packController.getPackById);

export default router;
