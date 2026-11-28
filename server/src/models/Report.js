import mongoose from 'mongoose';
import { STATUSES, VISIBILITY, PRIORITIES } from '../utils/constants.js';
import { publicCoordinatesFor, isApproximateLocation } from '../utils/geo.js';

const { ObjectId } = mongoose.Schema.Types;

const statusHistorySchema = new mongoose.Schema(
  {
    from: { type: String, enum: [...STATUSES, null], default: null },
    to: { type: String, enum: STATUSES, required: true },
    changedBy: { type: ObjectId, ref: 'User', default: null },
    message: { type: String, default: '', maxlength: 1000 }, // public-facing
    note: { type: String, default: '', maxlength: 2000 }, // internal only
    changedAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const moderationNoteSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    note: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 8, maxlength: 160 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 8000 },
    category: { type: ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: ObjectId, ref: 'Category', default: null },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        caption: { type: String, default: '' },
      },
    ],
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
    },
    district: { type: String, default: 'Tangail', trim: true, maxlength: 100, index: true },
    upazila: { type: String, default: '', trim: true, maxlength: 120, index: true },
    unionOrWard: { type: String, default: '', trim: true, maxlength: 160 },
    locality: { type: String, default: '', trim: true, maxlength: 200 },
    dateObserved: { type: Date, required: true, index: true },
    priority: { type: String, enum: PRIORITIES, default: 'medium', index: true },
    status: { type: String, enum: STATUSES, default: 'submitted', index: true },
    isApproved: { type: Boolean, default: false, index: true },
    approvedBy: { type: ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
    visibility: { type: String, enum: VISIBILITY, default: 'public', index: true },
    isSensitive: { type: Boolean, default: false, index: true },
    isArchived: { type: Boolean, default: false, index: true },
    isDraft: { type: Boolean, default: false, index: true },
    isSample: { type: Boolean, default: false, index: true },
    duplicateOf: { type: ObjectId, ref: 'Report', default: null },
    submittedBy: { type: ObjectId, ref: 'User', required: true, index: true },
    assignedTo: { type: ObjectId, ref: 'User', default: null },
    verification: {
      isVerified: { type: Boolean, default: false },
      verifiedBy: { type: ObjectId, ref: 'User', default: null },
      verifiedAt: { type: Date, default: null },
      note: { type: String, default: '' },
    },
    resolution: {
      note: { type: String, default: '' },
      resolvedBy: { type: ObjectId, ref: 'User', default: null },
      resolvedAt: { type: Date, default: null },
    },
    moderationNotes: { type: [moderationNoteSchema], default: [] },
    statusHistory: { type: [statusHistorySchema], default: [] },
    abuseReports: [
      {
        reporter: { type: ObjectId, ref: 'User', default: null },
        reason: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

reportSchema.index({ location: '2dsphere' });
reportSchema.index({ title: 'text', description: 'text', locality: 'text' });
reportSchema.index({ status: 1, visibility: 1, createdAt: -1 });
reportSchema.index({ submittedBy: 1, createdAt: -1 });

/** Safe representation for public feeds and map payloads. */
reportSchema.methods.toPublicJSON = function toPublicJSON() {
  const approximate = isApproximateLocation(this);
  // Handles both populated documents and lean-hydrated populated objects.
  const category = this.category && typeof this.category === 'object' && this.category.name ? this.category : null;
  const subcategory = this.subcategory && typeof this.subcategory === 'object' && this.subcategory.name ? this.subcategory : null;

  return {
    id: this._id.toString(),
    title: this.title,
    description: this.description,
    isSample: Boolean(this.isSample),
    category:
      category && typeof category === 'object'
        ? { id: category._id.toString(), name: category.name, slug: category.slug, icon: category.icon }
        : String(this.category),
    subcategory:
      subcategory && typeof subcategory === 'object'
        ? { id: subcategory._id.toString(), name: subcategory.name, slug: subcategory.slug }
        : this.subcategory
          ? String(this.subcategory)
          : null,
    images: this.images.map((image) => ({ url: image.url, caption: image.caption || '' })),
    location: {
      type: 'Point',
      coordinates: publicCoordinatesFor(this),
      approximate,
    },
    district: this.district,
    upazila: this.upazila,
    unionOrWard: approximate ? '' : this.unionOrWard,
    locality: approximate ? '' : this.locality,
    dateObserved: this.dateObserved,
    priority: this.priority,
    status: this.status,
    verification: { isVerified: Boolean(this.verification?.isVerified) },
    resolution: this.status === 'resolved' ? { note: this.resolution?.note || '' } : null,
    statusHistory: (this.statusHistory || [])
      .filter((entry) => entry.message)
      .map((entry) => ({
        status: entry.to,
        message: entry.message,
        changedAt: entry.changedAt,
      })),
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

/** Richer representation for the reporter / staff who own the report. */
reportSchema.methods.toOwnerJSON = function toOwnerJSON() {
  const base = this.toPublicJSON();
  base.locality = this.locality;
  base.unionOrWard = this.unionOrWard;
  base.location.coordinates = this.location?.coordinates || [0, 0];
  base.location.approximate = false;
  base.isSensitive = Boolean(this.isSensitive);
  base.isApproved = Boolean(this.isApproved);
  base.visibility = this.visibility;
  base.isArchived = this.isArchived;
  base.statusHistory = (this.statusHistory || []).map((entry) => ({
    from: entry.from,
    to: entry.to,
    message: entry.message || '',
    changedAt: entry.changedAt,
  }));
  return base;
};

/** Full staff representation, including private moderation data. */
reportSchema.methods.toAdminJSON = function toAdminJSON() {
  const base = this.toOwnerJSON();
  base.submittedBy = this.submittedBy && typeof this.submittedBy === 'object' && this.submittedBy.name
    ? { id: this.submittedBy._id.toString(), name: this.submittedBy.name, email: this.submittedBy.email }
    : this.submittedBy
      ? String(this.submittedBy)
      : null;
  base.moderationNotes = this.moderationNotes || [];
  base.statusHistory = (this.statusHistory || []).map((entry) => ({
    from: entry.from,
    to: entry.to,
    message: entry.message || '',
    note: entry.note || '',
    changedBy: entry.changedBy?.name || null,
    changedAt: entry.changedAt,
  }));
  base.verification = this.verification;
  base.resolution = this.resolution;
  base.assignedTo = this.assignedTo?._id ? { id: this.assignedTo._id.toString(), name: this.assignedTo.name } : this.assignedTo;
  base.abuseReports = this.abuseReports || [];
  return base;
};

const Report = mongoose.model('Report', reportSchema);
export default Report;
