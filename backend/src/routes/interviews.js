import express from 'express';
import {
  scheduleInterview,
  getInterviewByApplication,
  getMyInterviews,
  updateInterview,
  deleteInterview
} from '../controllers/interviewController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

router.post('/', authenticate, requireRole('recruiter'), scheduleInterview);
router.get('/application/:applicationId', authenticate, getInterviewByApplication);
router.get('/me', authenticate, requireRole('candidate'), getMyInterviews);
router.put('/:id', authenticate, requireRole('recruiter'), updateInterview);
router.delete('/:id', authenticate, requireRole('recruiter'), deleteInterview);

export default router;
