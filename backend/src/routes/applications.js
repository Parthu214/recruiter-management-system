import express from 'express';
import {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  withdrawApplication
} from '../controllers/applicationController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';
import { uploadResume } from '../middleware/upload.js';

const router = express.Router();

router.post('/', authenticate, requireRole('candidate'), uploadResume.single('resume'), applyToJob);
router.get('/me', authenticate, requireRole('candidate'), getMyApplications);
router.delete('/:id', authenticate, requireRole('candidate'), withdrawApplication);
router.get('/job/:jobId', authenticate, requireRole('recruiter'), getJobApplications);
router.put('/:id/status', authenticate, requireRole('recruiter'), updateApplicationStatus);

export default router;
