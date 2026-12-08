import { Router } from 'express';
import {
  listNotifications,
  streamNotifications,
  markRead,
  markUnread,
  markAllRead,
  deleteNotification,
  deleteAllRead,
} from '../controllers/notificationController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();
router.use(protect);

router.get('/', listNotifications);
router.get('/stream', streamNotifications);
router.patch('/read-all', markAllRead);
router.delete('/read', deleteAllRead);
router.patch('/:id/read', markRead);
router.patch('/:id/unread', markUnread);
router.delete('/:id', deleteNotification);

export default router;
