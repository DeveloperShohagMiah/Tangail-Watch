import Report from '../models/Report.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { isCloudinaryConfigured, uploadImageBuffer, deleteImage } from '../config/cloudinary.js';
import { publicFilter, runReportQuery, pushStatusHistory } from '../services/reportService.js';
import { notifyUser } from '../services/notificationService.js';
import { STAFF_ROLES } from '../utils/roles.js';

const findReportOrThrow = async (id) => {
  const report = await Report.findById(id)
    .populate('category', 'name slug icon')
    .populate('subcategory', 'name slug');
  if (!report) throw ApiError.notFound('Report not found');
  return report;
};

export const createReport = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    subcategory,
    district,
    upazila,
    unionOrWard,
    locality,
    latitude,
    longitude,
    dateObserved,
    priority,
    visibility,
    isSensitive,
    additionalInfo,
    draft,
  } = req.body;

  if (req.files?.length && !isCloudinaryConfigured) {
    throw new ApiError(
      503,
      'Photo uploads are currently unavailable because the server has no Cloudinary configuration. Submit without photos or configure Cloudinary.',
    );
  }

  const images = [];
  try {
    for (const file of req.files || []) {
      const uploaded = await uploadImageBuffer(file.buffer);
      images.push({ url: uploaded.url, publicId: uploaded.publicId });
    }
  } catch (error) {
    // Clean up anything that did upload before failing the request.
    await Promise.all(images.map((image) => deleteImage(image.publicId)));
    throw new ApiError(502, 'Image upload failed. Please try again.');
  }

  const fullDescription = [description, additionalInfo ? `\n\nAdditional information: ${additionalInfo}` : ''].join('');

  const report = await Report.create({
    title,
    description: fullDescription,
    category,
    subcategory: subcategory || null,
    images,
    district: district || 'Tangail',
    upazila: upazila || '',
    unionOrWard: unionOrWard || '',
    locality: locality || '',
    location: {
      type: 'Point',
      coordinates: [Number(longitude) || 0, Number(latitude) || 0],
    },
    dateObserved: new Date(dateObserved),
    priority: priority || 'medium',
    visibility: draft ? 'private' : visibility || 'public',
    isSensitive: Boolean(isSensitive),
    isDraft: Boolean(draft),
    submittedBy: req.user._id,
  });

  pushStatusHistory(report, {
    to: 'submitted',
    changedBy: req.user._id,
    message: draft ? 'Draft saved.' : 'Report submitted and awaiting moderation.',
  });
  await report.save();

  if (!draft) {
    await notifyUser({
      recipient: req.user._id,
      title: 'Report submitted',
      message: `We received "${report.title}". It will be visible publicly after moderator approval.`,
      type: 'report_update',
      relatedReport: report._id,
    });
  }

  sendSuccess(res, { report: report.toOwnerJSON() }, draft ? 'Draft saved' : 'Report submitted for review', 201);
});

export const listReports = asyncHandler(async (req, res) => {
  const result = await runReportQuery(publicFilter(req.query), req.query, 'public');
  sendSuccess(res, result.data, 'Reports retrieved', 200, result.meta);
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await findReportOrThrow(req.params.id);
  const isStaff = req.user && STAFF_ROLES.includes(req.user.role);
  const isOwner = req.user && report.submittedBy.toString() === req.user._id.toString();

  if (!report.isApproved && !isStaff && !isOwner) throw ApiError.notFound('Report not found');
  if (report.visibility !== 'public' && !isStaff && !isOwner) throw ApiError.notFound('Report not found');

  let related = [];
  if (report.isApproved) {
    related = await Report.find({
      _id: { $ne: report._id },
      isApproved: true,
      visibility: 'public',
      isArchived: false,
      category: report.category._id || report.category,
    })
      .populate('category', 'name slug icon')
      .sort('-createdAt')
      .limit(3)
      .lean();
    related = related.map((doc) => Report.hydrate(doc).toPublicJSON());
  }

  const payload = isStaff ? report.toAdminJSON() : isOwner ? report.toOwnerJSON() : report.toPublicJSON();
  sendSuccess(res, { report: payload, related }, 'Report retrieved');
});

export const listMyReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = (() => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    return { page, limit, skip: (page - 1) * limit };
  })();

  const filter = { submittedBy: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.title = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const [docs, total] = await Promise.all([
    Report.find(filter)
      .populate('category', 'name slug icon')
      .populate('subcategory', 'name slug')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  sendSuccess(
    res,
    docs.map((doc) => Report.hydrate(doc).toOwnerJSON()),
    'Your reports retrieved',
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

export const updateReport = asyncHandler(async (req, res) => {
  const report = await findReportOrThrow(req.params.id);
  const isOwner = report.submittedBy.toString() === req.user._id.toString();
  const isStaff = STAFF_ROLES.includes(req.user.role);
  if (!isOwner && !isStaff) throw ApiError.forbidden('You cannot edit this report');
  if (!['submitted', 'under_review'].includes(report.status) && !isStaff) {
    throw ApiError.forbidden('This report can no longer be edited');
  }
  if (req.files?.length && !isCloudinaryConfigured) {
    throw new ApiError(503, 'Photo uploads are unavailable until Cloudinary is configured.');
  }

  const uploaded = [];
  try {
    for (const file of req.files || []) {
      const result = await uploadImageBuffer(file.buffer);
      uploaded.push({ url: result.url, publicId: result.publicId });
    }
  } catch {
    await Promise.all(uploaded.map((image) => deleteImage(image.publicId)));
    throw new ApiError(502, 'Image upload failed');
  }

  const body = { ...req.body };
  ['draft', 'isSensitive', 'visibility'].forEach((key) => delete body[key]);
  Object.assign(report, body);
  if (uploaded.length) report.images = [...(report.images || []), ...uploaded];
  if (body.latitude !== undefined && body.longitude !== undefined) {
    report.location = {
      type: 'Point',
      coordinates: [Number(body.longitude) || 0, Number(body.latitude) || 0],
    };
  }

  // Any edit to a published report sends it back through moderation.
  if (report.isApproved && !isStaff) {
    report.isApproved = false;
    report.status = 'submitted';
    pushStatusHistory(report, {
      from: 'under_review',
      to: 'submitted',
      changedBy: req.user._id,
      message: 'Report updated by the reporter and returned to moderation.',
    });
  }
  await report.save();

  sendSuccess(res, { report: isStaff ? report.toAdminJSON() : report.toOwnerJSON() }, 'Report updated');
});

export const deleteReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound('Report not found');
  const isOwner = report.submittedBy.toString() === req.user._id.toString();
  if (!isOwner && !STAFF_ROLES.includes(req.user.role)) throw ApiError.forbidden();

  await Promise.all((report.images || []).map((image) => deleteImage(image.publicId)));
  await report.deleteOne();
  sendSuccess(res, null, 'Report deleted');
});

export const reportAbuse = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report || !report.isApproved) throw ApiError.notFound('Report not found');

  const alreadyReported = report.abuseReports.some(
    (entry) => entry.reporter?.toString() === req.user._id.toString(),
  );
  if (alreadyReported) throw ApiError.conflict('You have already reported this content');

  report.abuseReports.push({ reporter: req.user._id, reason: req.body.reason, createdAt: new Date() });
  await report.save();

  await notifyUser({
    recipient: report.submittedBy,
    title: 'Your report was flagged',
    message: `A community member flagged "${report.title}" for review. Moderators will take a look.`,
    type: 'abuse',
    relatedReport: report._id,
  });

  sendSuccess(res, null, 'Thank you. Moderators will review this report.');
});

export const nearbyReports = asyncHandler(async (req, res) => {
  const { lng, lat, radius = 50000 } = req.query;
  if (!lng || !lat) throw ApiError.badRequest('lng and lat are required');

  const reports = await Report.find({
    isApproved: true,
    visibility: 'public',
    isArchived: false,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Math.min(Number(radius) || 50000, 200000),
      },
    },
  })
    .populate('category', 'name slug icon')
    .limit(500)
    .lean();

  sendSuccess(res, reports.map((doc) => Report.hydrate(doc).toPublicJSON()), 'Nearby reports retrieved');
});
