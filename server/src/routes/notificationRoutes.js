import { Router } from 'express';
import { listNotifications, streamNotifications, markRead, markAllRead, deleteNotification } from '../controllers/notificationController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();
router.use(protect);

router.get('/', listNotifications);
router.get('/stream', streamNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markRead);
router.delete('/:id', deleteNotification);

export default router;
