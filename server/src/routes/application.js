import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createApplication,
  getApplications,
  getApplicationStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';

const router = Router();

router.use(protect);

router.post('/', createApplication);
router.get('/', getApplications);
router.get('/stats', getApplicationStats);
router.get('/:id', getApplicationById);
router.patch('/:id', updateApplication);
router.delete('/:id', deleteApplication);

export default router;
