import Notification from '../models/Notification.js';

export async function notifyUser({
  recipient,
  title,
  message,
  type = 'report_update',
  relatedReport = null,
}) {
  if (!recipient) return null;
  return Notification.create({ recipient, title, message, type, relatedReport });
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
