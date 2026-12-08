import Report from '../models/Report.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, pushStatusHistory, STATUS_MESSAGES, escapeRegex } from '../services/reportService.js';
import { notifyReportStatus } from '../services/notificationService.js';
import { deleteImage } from '../config/cloudinary.js';
import { publish } from '../services/notificationBus.js';
import { STAFF_ROLES } from '../utils/roles.js';

const getReportOrThrow = async (id) => {
  const report = await Report.findById(id)
    .populate('category', 'name slug icon')
    .populate('subcategory', 'name slug')
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email');
  if (!report) throw ApiError.notFound('Report not found');
  return report;
};

export const listReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category && /^[0-9a-fA-F]{24}$/.test(req.query.category)) filter.category = req.query.category;
  if (req.query.visibility) filter.visibility = req.query.visibility;
  if (req.query.isApproved === 'true') filter.isApproved = true;
  if (req.query.isApproved === 'false') filter.isApproved = false;
  if (req.query.sensitive === 'true') filter.isSensitive = true;
  if (req.query.isArchived === 'true') filter.isArchived = true;
  if (req.query.upazila) filter.upazila = { $regex: escapeRegex(req.query.upazila), $options: 'i' };
  if (req.query.search) {
    filter.$or = [
      { title: { $regex: escapeRegex(req.query.search), $options: 'i' } },
      { description: { $regex: escapeRegex(req.query.search), $options: 'i' } },
    ];
  }

  const [docs, total] = await Promise.all([
    Report.find(filter)
      .populate('category', 'name slug icon')
      .populate('subcategory', 'name slug')
      .populate('submittedBy', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  sendSuccess(
    res,
    docs.map((doc) => Report.hydrate(doc).toAdminJSON()),
    'Reports retrieved',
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

export const getReport = asyncHandler(async (req, res) => {
  const report = await getReportOrThrow(req.params.id);
  sendSuccess(res, { report: report.toAdminJSON() }, 'Report retrieved');
});

const applyStatus = async (req, res, status, extra = {}) => {
  const report = await getReportOrThrow(req.params.id);
  const previous = report.status;
  const publicMessage = req.body.message || STATUS_MESSAGES[status] || `Status updated to ${status.replaceAll('_', ' ')}`;

  report.status = status;
  if (status === 'under_review' || status === 'verified' || status === 'forwarded' || status === 'in_progress' || status === 'resolved') {
    report.isApproved = true;
    if (!report.approvedAt) {
      report.approvedBy = req.user._id;
      report.approvedAt = new Date();
    }
  }
  if (status === 'verified') {
    report.verification = {
      isVerified: true,
      verifiedBy: req.user._id,
      verifiedAt: new Date(),
      note: req.body.note || '',
    };
  }
  if (status === 'resolved') {
    report.resolution = {
      note: publicMessage,
      resolvedBy: req.user._id,
      resolvedAt: new Date(),
    };
  }
  if (extra.visibility) report.visibility = extra.visibility;

  pushStatusHistory(report, {
    from: previous,
    to: status,
    changedBy: req.user._id,
    message: publicMessage,
    note: req.body.note || '',
  });
  await report.save();

  if (status !== 'rejected' && publicMessage) {
    await notifyReportStatus(report, status, publicMessage);
  }
  if (status === 'rejected') {
    await notifyUserForRejection(report, publicMessage);
  }

  sendSuccess(res, { report: report.toAdminJSON() }, `Report marked ${status.replaceAll('_', ' ')}`);
};

async function notifyUserForRejection(report, message) {
  const { notifyUser } = await import('../services/notificationService.js');
  return notifyUser({
    recipient: report.submittedBy?._id || report.submittedBy,
    title: 'Report not published',
    message: `Your report "${report.title}" was not published after review. ${message || ''}`.trim(),
    type: 'moderation',
    relatedReport: report._id,
  });
}

export const updateStatus = asyncHandler(async (req, res) => applyStatus(req, res, req.body.status));
export const approveReport = asyncHandler(async (req, res) => applyStatus(req, res, 'under_review'));
export const rejectReport = asyncHandler(async (req, res) => applyStatus(req, res, 'rejected'));
export const verifyReport = asyncHandler(async (req, res) => applyStatus(req, res, 'verified'));

export const addModerationNote = asyncHandler(async (req, res) => {
  const report = await getReportOrThrow(req.params.id);
  report.moderationNotes.push({ author: req.user._id, note: req.body.note, createdAt: new Date() });
  await report.save();
  sendSuccess(res, { report: report.toAdminJSON() }, 'Internal note added');
});

export const editReport = asyncHandler(async (req, res) => {
  const report = await getReportOrThrow(req.params.id);
  const allowed = [
    'title',
    'description',
    'category',
    'subcategory',
    'district',
    'upazila',
    'unionOrWard',
    'locality',
    'priority',
    'visibility',
    'isSensitive',
    'isArchived',
    'duplicateOf',
    'assignedTo',
  ];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) report[key] = req.body[key];
  });
  if (req.body.latitude !== undefined && req.body.longitude !== undefined) {
    report.location = {
      type: 'Point',
      coordinates: [Number(req.body.longitude) || 0, Number(req.body.latitude) || 0],
    };
  }
  await report.save();
  sendSuccess(res, { report: report.toAdminJSON() }, 'Report updated');
});

export const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound('Report not found');
  await Promise.all((report.images || []).map((image) => deleteImage(image.publicId)));
  await report.deleteOne();
  await Notification.deleteMany({ relatedReport: report._id });
  sendSuccess(res, null, 'Report permanently deleted');
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: escapeRegex(req.query.search), $options: 'i' } },
      { email: { $regex: escapeRegex(req.query.search), $options: 'i' } },
    ];
  }
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isSuspended === 'true') filter.isSuspended = true;

  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  sendSuccess(
    res,
    users.map(({ password, ...user }) => ({ ...user, id: user._id.toString() })),
    'Users retrieved',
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

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, locality, upazila, isVerified, isSuspended } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  if (await User.exists({ email: normalizedEmail })) {
    throw ApiError.conflict('An account with that email already exists');
  }

  // The User model hashes the password in its pre-save hook.
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role,
    locality,
    upazila,
    isVerified,
    isSuspended,
  });

  sendSuccess(res, { user: user.toPublicJSON() }, 'User created', 201);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) throw ApiError.notFound('User not found');
  const { password: _password, ...safe } = user;
  const [reportCount] = await Promise.all([
    Report.countDocuments({ submittedBy: user._id }),
  ]);
  sendSuccess(res, { user: { ...safe, id: user._id.toString(), reportCount } }, 'User retrieved');
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (user._id.toString() === req.user._id.toString()) throw ApiError.badRequest('You cannot change your own role');
  user.role = req.body.role;
  await user.save();
  sendSuccess(res, { user: user.toPublicJSON() }, 'User role updated');
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (user._id.toString() === req.user._id.toString()) throw ApiError.badRequest('You cannot suspend yourself');
  user.isSuspended = req.body.isSuspended;
  await user.save();
  sendSuccess(res, { user: user.toPublicJSON() }, 'Account status updated');
});

const adminNotificationQuery = (req) => {
  const filter = {};
  if (req.query.isRead === 'true') filter.isStaffRead = true;
  if (req.query.isRead === 'false') filter.isStaffRead = false;
  if (req.query.search) {
    const search = escapeRegex(String(req.query.search).trim());
    filter.$or = [{ title: { $regex: search, $options: 'i' } }, { message: { $regex: search, $options: 'i' } }];
  }
  return filter;
};

/** Staff acknowledgement counts, always derived from the database after a mutation. */
const staffCounts = async () => {
  const [unreadCount, readCount] = await Promise.all([
    Notification.countDocuments({ isStaffRead: false }),
    Notification.countDocuments({ isStaffRead: true }),
  ]);
  return { unreadCount, readCount };
};

/** Broadcast fresh staff counts to every connected moderator/admin tab. */
const publishStaffEvent = async (payload) => {
  const counts = await staffCounts();
  const staff = await User.find({ role: { $in: STAFF_ROLES } }, '_id').lean();
  const event = { ...payload, staff: true, ...counts };
  staff.forEach((user) => publish(user._id, event));
  return counts;
};

const serializeNotification = (notification) => {
  const plain = typeof notification.toObject === 'function' ? notification.toObject() : notification;
  return { ...plain, id: String(plain._id) };
};

export const listAdminNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = adminNotificationQuery(req);

  const [notifications, total, unreadCount, readCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ isStaffRead: false }),
    Notification.countDocuments({ isStaffRead: true }),
  ]);

  sendSuccess(
    res,
    {
      notifications: notifications.map(serializeNotification),
      unreadCount,
      readCount,
    },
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

const setStaffRead = async (req, res, isStaffRead) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) throw ApiError.notFound('Notification not found');
  notification.isStaffRead = isStaffRead;
  notification.staffReadAt = isStaffRead ? new Date() : null;
  await notification.save();

  const counts = await publishStaffEvent({
    type: isStaffRead ? 'read' : 'unread',
    id: String(notification._id),
  });
  sendSuccess(
    res,
    { notification: serializeNotification(notification), ...counts },
    isStaffRead ? 'Notification marked as read' : 'Notification marked as unread',
  );
};

export const markAdminNotificationRead = asyncHandler(async (req, res) => setStaffRead(req, res, true));
export const markAdminNotificationUnread = asyncHandler(async (req, res) => setStaffRead(req, res, false));

export const markAllAdminNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ isStaffRead: false }, { $set: { isStaffRead: true, staffReadAt: new Date() } });
  const counts = await publishStaffEvent({ type: 'read_all' });
  sendSuccess(res, counts, 'All notifications marked as read');
});

export const deleteAdminNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndDelete(req.params.id);
  if (!notification) throw ApiError.notFound('Notification not found');
  const counts = await publishStaffEvent({ type: 'deleted', id: String(notification._id) });
  sendSuccess(res, counts, 'Notification removed');
});
