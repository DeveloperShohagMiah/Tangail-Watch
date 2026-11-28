import Report from '../models/Report.js';
import { STATUSES } from '../utils/constants.js';

/** Build the base filter for public, moderated reports. */
export function publicFilter(query = {}) {
  const filter = {
    isApproved: true,
    visibility: 'public',
    isArchived: false,
  };

  if (query.category && /^[0-9a-fA-F]{24}$/.test(query.category)) filter.category = query.category;
  if (query.status && STATUSES.includes(query.status)) filter.status = query.status;
  if (query.upazila) filter.upazila = { $regex: escapeRegex(query.upazila), $options: 'i' };
  if (query.priority) filter.priority = query.priority;
  if (query.dateFrom || query.dateTo) {
    filter.createdAt = {};
    if (query.dateFrom) filter.createdAt.$gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const to = new Date(query.dateTo);
      to.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = to;
    }
  }
  if (query.search) {
    filter.$or = [
      { title: { $regex: escapeRegex(query.search), $options: 'i' } },
      { description: { $regex: escapeRegex(query.search), $options: 'i' } },
      { locality: { $regex: escapeRegex(query.search), $options: 'i' } },
    ];
  }
  if (query.near && typeof query.near === 'string') {
    const [lng, lat] = query.near.split(',').map(Number);
    if (Number.isFinite(lng) && Number.isFinite(lat)) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: Number(query.radius) || 50000,
        },
      };
    }
  }
  return filter;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parsePagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  return { page, limit, skip: (page - 1) * limit };
}

export function sortString(sort, allowed = ['createdAt', '-createdAt', 'dateObserved', '-dateObserved', 'priority']) {
  return allowed.includes(sort) ? sort : '-createdAt';
}

export async function runReportQuery(filter, query, serialize = 'public') {
  const { page, limit, skip } = parsePagination(query);
  const sort = sortString(query.sort);
  const [docs, total] = await Promise.all([
    Report.find(filter)
      .populate('category', 'name slug icon')
      .populate('subcategory', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: false }),
    Report.countDocuments(filter),
  ]);

  // Rehydrate just enough for the serializer methods.
  const data = docs.map((doc) => {
    const report = Report.hydrate(doc);
    if (serialize === 'admin') return report.toAdminJSON();
    if (serialize === 'owner') return report.toOwnerJSON();
    return report.toPublicJSON();
  });

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}

export function pushStatusHistory(report, { from, to, changedBy = null, message = '', note = '' }) {
  report.statusHistory.push({
    from: from ?? null,
    to,
    changedBy,
    message: String(message || '').slice(0, 1000),
    note: String(note || '').slice(0, 2000),
    changedAt: new Date(),
  });
}

export const STATUS_MESSAGES = {
  under_review: 'Your report is now public and awaiting moderator review.',
  verified: 'Moderators have verified this report.',
  forwarded: 'This report has been forwarded to the responsible team.',
  in_progress: 'Work on this issue is in progress.',
  resolved: 'This issue has been marked resolved.',
  rejected: 'This report was not published after review.',
};
