import { Router } from 'express';
import * as packController from '../controllers/pack.controller';

const router = Router();

router.get('/', packController.getPacks);
router.get('/:id', packController.getPackById);
router.post('/', packController.createPack);
router.put('/:id', packController.updatePack);
router.delete('/:id', packController.deletePack);

export default router;
