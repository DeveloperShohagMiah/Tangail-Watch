import { Router } from 'express';
import { publicStats, myStats } from '../controllers/dashboardController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/public-stats', publicStats);
router.get('/my-stats', protect, myStats);

export default router;
