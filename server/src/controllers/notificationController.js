import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { escapeRegex } from '../services/reportService.js';
import { subscribe, publish } from '../services/notificationBus.js';

const serialize = (notification) => {
  const plain = typeof notification.toObject === 'function' ? notification.toObject() : notification;
  return { ...plain, id: String(plain._id) };
};

/** Authoritative counts, always derived from the database after a mutation. */
const countsFor = async (recipient) => {
  const [unreadCount, readCount] = await Promise.all([
    Notification.countDocuments({ recipient, isRead: false }),
    Notification.countDocuments({ recipient, isRead: true }),
  ]);
  return { unreadCount, readCount };
};

export const listNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { recipient: req.user._id };
  if (req.query.isRead === 'true') filter.isRead = true;
  if (req.query.isRead === 'false') filter.isRead = false;
  if (req.query.search) {
    const search = escapeRegex(String(req.query.search).trim());
    filter.$or = [{ title: { $regex: search, $options: 'i' } }, { message: { $regex: search, $options: 'i' } }];
  }

  const [notifications, total, unreadCount, readCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    Notification.countDocuments({ recipient: req.user._id, isRead: true }),
  ]);

  sendSuccess(
    res,
    { notifications: notifications.map(serialize), unreadCount, readCount },
    'Notifications retrieved',
    200,
    {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  );
});

/** Server-Sent Events stream used by the dashboard to stay live. */
export const streamNotifications = asyncHandler(async (req, res) => {
  subscribe(req.user._id, res);
});

const notifyReadState = async (req, notification, type) => {
  const counts = await countsFor(req.user._id);
  publish(req.user._id, { type, id: String(notification._id), ...counts });
  return counts;
};

export const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw ApiError.notFound('Notification not found');
  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
  }

  const counts = await notifyReadState(req, notification, 'read');
  sendSuccess(res, { notification: serialize(notification), ...counts }, 'Notification marked as read');
});

export const markUnread = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw ApiError.notFound('Notification not found');
  notification.isRead = false;
  notification.readAt = null;
  await notification.save();

  const counts = await notifyReadState(req, notification, 'unread');
  sendSuccess(res, { notification: serialize(notification), ...counts }, 'Notification marked as unread');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true, readAt: new Date() } },
  );
  const counts = await countsFor(req.user._id);
  publish(req.user._id, { type: 'read_all', ...counts });
  sendSuccess(res, counts, 'All notifications marked as read');
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
  if (!notification) throw ApiError.notFound('Notification not found');

  const counts = await countsFor(req.user._id);
  publish(req.user._id, { type: 'deleted', id: String(notification._id), ...counts });
  sendSuccess(res, counts, 'Notification removed');
});

export const deleteAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.deleteMany({ recipient: req.user._id, isRead: true });
  const counts = await countsFor(req.user._id);
  publish(req.user._id, { type: 'deleted', ...counts });
  sendSuccess(res, { deleted: result.deletedCount, ...counts }, 'Read notifications removed');
});
