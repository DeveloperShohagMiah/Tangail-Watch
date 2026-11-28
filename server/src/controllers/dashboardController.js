import Report from '../models/Report.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const statusCounts = async (match = {}) => {
  const rows = await Report.aggregate([
    { $match: match },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((row) => [row._id, row.count]));
};

export const publicStats = asyncHandler(async (_req, res) => {
  const [approved, resolved, inProgress, categories] = await Promise.all([
    Report.countDocuments({ isApproved: true, visibility: 'public', isArchived: false }),
    Report.countDocuments({ isApproved: true, status: 'resolved', isArchived: false }),
    Report.countDocuments({ isApproved: true, status: { $in: ['forwarded', 'in_progress'] }, isArchived: false }),
    Category.countDocuments({ isActive: true }),
  ]);
  sendSuccess(res, { approved, resolved, inProgress, categories }, 'Public statistics');
});

export const myStats = asyncHandler(async (req, res) => {
  const own = { submittedBy: req.user._id, isDraft: false };
  const [total, statuses, recent] = await Promise.all([
    Report.countDocuments(own),
    statusCounts(own),
    Report.find(own)
      .populate('category', 'name slug icon')
      .sort('-createdAt')
      .limit(5)
      .lean(),
  ]);
  sendSuccess(
    res,
    {
      total,
      underReview: (statuses.submitted || 0) + (statuses.under_review || 0),
      verified: statuses.verified || 0,
      resolved: statuses.resolved || 0,
      rejected: statuses.rejected || 0,
      byStatus: statuses,
      recent: recent.map((doc) => Report.hydrate(doc).toOwnerJSON()),
    },
    'Your dashboard statistics',
  );
});

export const adminStats = asyncHandler(async (_req, res) => {
  const [total, statuses, categories, upazilas, users, recent, monthly] = await Promise.all([
    Report.countDocuments({ isDraft: false }),
    statusCounts({ isDraft: false }),
    Report.aggregate([
      { $match: { isApproved: true } },
      { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $group: { _id: '$cat.name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Report.aggregate([
      { $match: { isApproved: true, upazila: { $ne: '' } } },
      { $group: { _id: '$upazila', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    User.countDocuments(),
    Report.find({ isDraft: false })
      .populate('category', 'name slug icon')
      .populate('submittedBy', 'name email')
      .sort('-createdAt')
      .limit(6)
      .lean(),
    Report.aggregate([
      { $match: { isDraft: false } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);

  sendSuccess(
    res,
    {
      total,
      pending: (statuses.submitted || 0) + (statuses.under_review || 0),
      verified: statuses.verified || 0,
      resolved: statuses.resolved || 0,
      rejected: statuses.rejected || 0,
      users,
      byStatus: statuses,
      byCategory: categories.map((row) => ({ name: row._id, value: row.count })),
      byUpazila: upazilas.map((row) => ({ name: row._id, value: row.count })),
      monthly: monthly.map((row) => ({ month: row._id, count: row.count })),
      recent: recent.map((doc) => {
        const report = Report.hydrate(doc);
        const json = report.toAdminJSON();
        return json;
      }),
    },
    'Admin dashboard statistics',
  );
});
