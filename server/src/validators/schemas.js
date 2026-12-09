import { z } from 'zod';
import { STATUSES, PRIORITIES, VISIBILITY, CATEGORY_ICONS } from '../utils/constants.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier');

const boolFromForm = z.preprocess((value) => {
  if (typeof value === 'string') return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
  return Boolean(value);
}, z.boolean());

const numberFromForm = z.preprocess((value) => {
  if (value === '' || value === null || value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}, z.number());

// HTML form controls submit empty strings for untouched optional fields.
const blankToUndefined = (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value);

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email(),
    password: passwordSchema,
    confirmPassword: z.string(),
    locality: z.string().trim().max(160).optional().default(''),
    upazila: z.string().trim().max(120).optional().default(''),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  rememberMe: boolFromForm.optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().regex(/^[a-f0-9]{64}$/, 'Invalid reset token'),
  password: passwordSchema,
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  locality: z.string().trim().max(160).optional().default(''),
  upazila: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
  privacy: z
    .object({
      showEmail: boolFromForm.optional().default(false),
      showLocation: boolFromForm.optional().default(true),
    })
    .optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const optionalObjectId = z.preprocess(blankToUndefined, objectId.optional().nullable());

// Drafts may contain partial data; full details are only required when a
// report is actually submitted for moderation.
const reportBaseSchema = z.object({
  title: z.string().trim().max(160).optional().default(''),
  description: z.string().trim().max(8000).optional().default(''),
  category: optionalObjectId.optional().default(null),
  subcategory: optionalObjectId.optional().default(null),
  district: z.string().trim().max(100).optional().default('Tangail'),
  upazila: z.string().trim().max(120).optional().default(''),
  unionOrWard: z.string().trim().max(160).optional().default(''),
  locality: z.string().trim().max(200).optional().default(''),
  latitude: numberFromForm.optional().refine((v) => v === undefined || (v >= -90 && v <= 90), 'Invalid latitude'),
  longitude: numberFromForm.optional().refine((v) => v === undefined || (v >= -180 && v <= 180), 'Invalid longitude'),
  dateObserved: z.preprocess(
    (v) => (v ? new Date(v) : undefined),
    z.date({ invalid_type_error: 'Invalid date observed' }).optional(),
  ),
  priority: z.enum(PRIORITIES).optional().default('medium'),
  visibility: z.enum(VISIBILITY).optional().default('public'),
  isSensitive: boolFromForm.optional().default(false),
  additionalInfo: z.string().trim().max(3000).optional().default(''),
  draft: boolFromForm.optional().default(false),
});

const validateSubmission = (data, ctx) => {
  const issue = (path, message) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

  if (data.isSensitive && data.visibility === 'public') {
    issue('visibility', 'Sensitive reports must use restricted or private visibility');
  }
  if (data.draft) return;

  if (!data.title || data.title.trim().length < 8) issue('title', 'Title must be at least 8 characters');
  if (!data.description || data.description.trim().length < 20) issue('description', 'Description must be at least 20 characters');
  if (!data.category) issue('category', 'Choose a category');
  if (!data.dateObserved || Number.isNaN(data.dateObserved.getTime())) issue('dateObserved', 'Invalid date observed');
  if (!data.upazila || !data.upazila.trim()) issue('upazila', 'Choose an upazila');
};

export const createReportSchema = reportBaseSchema.superRefine(validateSubmission);

export const updateReportSchema = reportBaseSchema.partial().omit({ draft: true });

/** Partial updates for a saved draft — no defaults are injected. */
export const updateDraftSchema = z
  .object({
    title: z.string().trim().max(160).optional(),
    description: z.string().trim().max(8000).optional(),
    category: optionalObjectId.optional(),
    subcategory: optionalObjectId.optional(),
    district: z.string().trim().max(100).optional(),
    upazila: z.string().trim().max(120).optional(),
    unionOrWard: z.string().trim().max(160).optional(),
    locality: z.string().trim().max(200).optional(),
    latitude: numberFromForm.optional().refine((v) => v === undefined || (v >= -90 && v <= 90), 'Invalid latitude'),
    longitude: numberFromForm.optional().refine((v) => v === undefined || (v >= -180 && v <= 180), 'Invalid longitude'),
    dateObserved: z.preprocess(
      (v) => (v ? new Date(v) : undefined),
      z.date({ invalid_type_error: 'Invalid date observed' }).optional(),
    ),
    priority: z.enum(PRIORITIES).optional(),
    visibility: z.enum(VISIBILITY).optional(),
    isSensitive: boolFromForm.optional(),
    additionalInfo: z.string().trim().max(3000).optional(),
  })
  .refine((data) => !(data.isSensitive && data.visibility === 'public'), {
    message: 'Sensitive reports must use restricted or private visibility',
    path: ['visibility'],
  });

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  // A blank slug means "generate one from the name" (create) or "keep the
  // existing slug" (update).
  slug: z.preprocess(
    blankToUndefined,
    z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*$/u, 'Use lowercase letters, numbers and hyphens')
      .optional(),
  ),
  description: z.string().trim().max(500).optional().default(''),
  icon: z.enum(CATEGORY_ICONS).optional().default('circle-help'),
  parentCategory: z.preprocess(blankToUndefined, objectId.optional().nullable()),
  isActive: boolFromForm.optional().default(true),
  sortOrder: numberFromForm.optional().default(0),
});

export const statusSchema = z.object({
  status: z.enum(STATUSES),
  message: z.string().trim().max(1000).optional().default(''),
  note: z.string().trim().max(2000).optional().default(''),
});

export const moderationNoteSchema = z.object({
  note: z.string().trim().min(1).max(2000),
});

export const createUserSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email(),
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(['citizen', 'moderator', 'admin']).optional().default('citizen'),
    locality: z.string().trim().max(160).optional().default(''),
    upazila: z.string().trim().max(120).optional().default(''),
    isVerified: boolFromForm.optional().default(true),
    isSuspended: boolFromForm.optional().default(false),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const roleSchema = z.object({
  role: z.enum(['citizen', 'moderator', 'admin']),
});

export const accountStatusSchema = z.object({
  isSuspended: boolFromForm,
});

export const abuseSchema = z.object({
  reason: z.string().trim().min(5).max(500),
});

export const listQuerySchema = z.object({
  page: z.preprocess((v) => Number(v) || 1, z.number().int().min(1).max(10000)),
  limit: z.preprocess((v) => Number(v) || 12, z.number().int().min(1).max(100)),
  sort: z.string().regex(/^[a-zA-Z_.-]+$/).optional().default('-createdAt'),
});

export { objectId };
