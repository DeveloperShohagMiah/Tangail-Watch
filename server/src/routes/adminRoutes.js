import { Router } from 'express';
import {
  listReports,
  getReport,
  updateStatus,
  approveReport,
  rejectReport,
  verifyReport,
  addModerationNote,
  editReport,
  deleteReport,
  listUsers,
  createUser,
  getUser,
  updateUserRole,
  updateUserStatus,
  listAdminNotifications,
  markAdminNotificationRead,
  markAdminNotificationUnread,
  markAllAdminNotificationsRead,
  deleteAdminNotification,
} from '../controllers/adminController.js';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { adminStats } from '../controllers/dashboardController.js';
import {
  statusSchema,
  moderationNoteSchema,
  categorySchema,
  roleSchema,
  accountStatusSchema,
  createUserSchema,
} from '../validators/schemas.js';
import { validate } from '../middlewares/validate.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = Router();
router.use(protect, authorize('admin', 'moderator'));

router.get('/dashboard/stats', adminStats);

router.get('/reports', listReports);
router.get('/reports/:id', getReport);
router.patch('/reports/:id/status', validate(statusSchema), updateStatus);
router.patch('/reports/:id/approve', validate(statusSchema.partial()), approveReport);
router.patch('/reports/:id/reject', validate(statusSchema.partial()), rejectReport);
router.patch('/reports/:id/verify', validate(statusSchema.partial()), verifyReport);
router.patch('/reports/:id/note', validate(moderationNoteSchema), addModerationNote);
router.patch('/reports/:id', editReport);
router.delete('/reports/:id', deleteReport);

router.get('/categories', listCategories);
router.post('/categories', validate(categorySchema), createCategory);
router.patch('/categories/:id', validate(categorySchema.partial()), updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/notifications', listAdminNotifications);
router.patch('/notifications/read-all', markAllAdminNotificationsRead);
router.patch('/notifications/:id/read', markAdminNotificationRead);
router.patch('/notifications/:id/unread', markAdminNotificationUnread);
router.delete('/notifications/:id', deleteAdminNotification);

// User management is restricted to full admins.
router.use('/users', authorize('admin'));
router.get('/users', listUsers);
router.post('/users', validate(createUserSchema), createUser);
router.get('/users/:id', getUser);
router.patch('/users/:id/role', validate(roleSchema), updateUserRole);
router.patch('/users/:id/status', validate(accountStatusSchema), updateUserStatus);

export default router;
