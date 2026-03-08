import express from 'express';
import { getMyCompany, createCompany, updateCompany, deleteCompany } from '../controllers/companyController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/me', authenticate, requireRole('recruiter'), getMyCompany);
router.post('/', authenticate, requireRole('recruiter'), createCompany);
router.put('/:id', authenticate, requireRole('recruiter'), updateCompany);
router.delete('/:id', authenticate, requireRole('recruiter'), deleteCompany);

export default router;
