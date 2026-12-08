import Notification from '../models/Notification.js';
import { publish } from './notificationBus.js';

function serialize(notification) {
  if (!notification) return null;
  const plain = typeof notification.toObject === 'function' ? notification.toObject() : notification;
  return { ...plain, id: String(plain._id) };
}

export async function notifyUser({
  recipient,
  title,
  message,
  type = 'report_update',
  relatedReport = null,
}) {
  if (!recipient) return null;

  const notification = await Notification.create({ recipient, title, message, type, relatedReport });
  const [unreadCount, readCount] = await Promise.all([
    Notification.countDocuments({ recipient, isRead: false }),
    Notification.countDocuments({ recipient, isRead: true }),
  ]);
  publish(recipient, { type: 'notification', notification: serialize(notification), unreadCount, readCount });
  return notification;
}

export async function notifyReportStatus(report, status, message) {
  return notifyUser({
    recipient: report.submittedBy,
    title: `Report update: ${status.replaceAll('_', ' ')}`,
    message: message || `Your report "${report.title}" was updated to ${status.replaceAll('_', ' ')}.`,
    type: 'report_update',
    relatedReport: report._id,
  });
}
