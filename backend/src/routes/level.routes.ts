import { Router } from 'express';
import * as levelController from '../controllers/level.controller';

const router = Router();

router.get('/', levelController.getAllLevels);
router.get('/levels', levelController.getAllLevels); // For compatibility
router.get('/:id', levelController.getLevelById);
router.post('/groups', levelController.createGroup);
router.delete('/groups/:id', levelController.deleteGroup);

router.post('/', levelController.createLevel);
router.put('/:id', levelController.updateLevel);
router.delete('/:id', levelController.deleteLevel);
router.post('/assign-trainer', levelController.assignTrainerToGroup);
router.delete('/remove-trainer/:groupId', levelController.removeTrainerFromGroup);

// Compatibility with old "Class" naming if needed
router.post('/', levelController.createClass);

export default router;
