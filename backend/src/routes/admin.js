import express from 'express';
import {
  getAllUsers,
  approveRecruiter,
  updateUser,
  deleteUser,
  getAllJobs,
  deleteJob,
  getStats,
  getAllApplications
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/users', authenticate, requireRole('admin'), getAllUsers);
router.put('/users/:id/approve', authenticate, requireRole('admin'), approveRecruiter);
router.put('/users/:id', authenticate, requireRole('admin'), updateUser);
router.delete('/users/:id', authenticate, requireRole('admin'), deleteUser);
router.get('/jobs', authenticate, requireRole('admin'), getAllJobs);
router.delete('/jobs/:id', authenticate, requireRole('admin'), deleteJob);
router.get('/stats', authenticate, requireRole('admin'), getStats);
router.get('/applications', authenticate, requireRole('admin'), getAllApplications);

export default router;
