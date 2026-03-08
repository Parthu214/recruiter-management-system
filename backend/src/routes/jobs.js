import express from 'express';
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getJobsByCompany
} from '../controllers/jobController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', getAllJobs);
router.get('/company/:companyId', authenticate, getJobsByCompany);
router.get('/:id', getJobById);

router.post('/', authenticate, requireRole('recruiter'), createJob);
router.put('/:id', authenticate, requireRole('recruiter'), updateJob);
router.delete('/:id', authenticate, requireRole('recruiter'), deleteJob);

export default router;
