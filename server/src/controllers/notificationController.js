import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { subscribe, publish } from '../services/notificationBus.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { recipient: req.user._id };
  if (req.query.isRead === 'true') filter.isRead = true;
  if (req.query.isRead === 'false') filter.isRead = false;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  sendSuccess(res, { notifications, unreadCount }, 'Notifications retrieved', 200, {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  });
});

/** Server-Sent Events stream used by the dashboard to stay live. */
export const streamNotifications = asyncHandler(async (req, res) => {
  subscribe(req.user._id, res);
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw ApiError.notFound('Notification not found');
  notification.isRead = true;
  await notification.save();

  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  publish(req.user._id, { type: 'read', id: String(notification._id), unreadCount });

  sendSuccess(res, { notification }, 'Notification marked as read');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { $set: { isRead: true } });
  publish(req.user._id, { type: 'read_all', unreadCount: 0 });
  sendSuccess(res, null, 'All notifications marked as read');
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw ApiError.notFound('Notification not found');

  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  publish(req.user._id, { type: 'deleted', id: String(notification._id), unreadCount });

  sendSuccess(res, null, 'Notification removed');
});
