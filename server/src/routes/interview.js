import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  startInterview,
  getInterview,
  getInterviewsByApplication,
} from '../controllers/interviewController.js';

const router = Router();

router.use(protect);

router.post('/:applicationId/start', startInterview);
router.get('/application/:applicationId', getInterviewsByApplication);
router.get('/:interviewId', getInterview);

export default router;
