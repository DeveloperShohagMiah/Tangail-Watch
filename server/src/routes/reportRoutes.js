import { Router } from 'express';
import {
  createReport,
  listReports,
  getReport,
  listMyReports,
  updateReport,
  deleteReport,
  reportAbuse,
  nearbyReports,
} from '../controllers/reportController.js';
import { createReportSchema, updateReportSchema, abuseSchema } from '../validators/schemas.js';
import { validate } from '../middlewares/validate.js';
import { protect, optionalAuth } from '../middlewares/auth.js';
import { uploadImages } from '../middlewares/upload.js';
import { submitLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.get('/', optionalAuth, listReports);
router.get('/nearby', nearbyReports);
router.get('/my-reports', protect, listMyReports);
router.post('/', protect, submitLimiter, uploadImages, validate(createReportSchema), createReport);

router.get('/:id', optionalAuth, getReport);
router.patch('/:id', protect, uploadImages, validate(updateReportSchema), updateReport);
router.delete('/:id', protect, deleteReport);
router.post('/:id/abuse', protect, submitLimiter, validate(abuseSchema), reportAbuse);

export default router;
