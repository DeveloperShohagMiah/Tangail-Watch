import { z } from 'zod';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGES } from './constants.js';
import { t } from '@/utils/localization.js';

/**
 * Schemas are built per render so Zod messages follow the active language.
 * Form state lives in React Hook Form and is untouched when a schema rebuilds.
 */
const message = (text) => t(text);

const password = () =>
  z
    .string()
    .min(8, message('Use at least 8 characters'))
    .max(128, message('Password is too long'))
    .regex(/[A-Za-z]/, message('Include at least one letter'))
    .regex(/[0-9]/, message('Include at least one number'));

const imageSchema = () =>
  z
    .array(z.instanceof(File, { message: message('Invalid image file') }))
    .max(MAX_IMAGES, message('You can upload up to 5 photos'))
    .superRefine((files, ctx) => {
      files.forEach((file, index) => {
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: message('Only JPG, PNG and WebP photos are allowed'), path: [index] });
        }
        if (file.size > MAX_IMAGE_BYTES) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: message('Each photo must be smaller than 5 MB'), path: [index] });
        }
      });
    });

export const createLoginSchema = () =>
  z.object({
    email: z.string().trim().min(1, message('Email is required')).email(message('Enter a valid email address')),
    password: z.string().min(1, message('Password is required')),
    rememberMe: z.boolean().optional().default(false),
  });

export const createForgotPasswordSchema = () =>
  z.object({
    email: z.string().trim().min(1, message('Email is required')).email(message('Enter a valid email address')),
  });

export const createResetPasswordSchema = () =>
  z
    .object({
      password: password(),
      confirmPassword: z.string().min(1, message('Confirm your password')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: message('Passwords do not match'),
      path: ['confirmPassword'],
    });

export const createRegisterSchema = () =>
  z
    .object({
      name: z.string().trim().min(2, message('Enter your name')).max(100),
      email: z.string().trim().min(1, message('Email is required')).email(message('Enter a valid email address')),
      password: password(),
      confirmPassword: z.string().min(1, message('Confirm your password')),
      locality: z.string().trim().max(160).optional().default(''),
      upazila: z.string().trim().max(120).optional().default(''),
      acceptTerms: z.boolean().refine((value) => value === true, message('Please accept the terms to continue')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: message('Passwords do not match'),
      path: ['confirmPassword'],
    });

export const createAdminUserSchema = () =>
  z
    .object({
      name: z.string().trim().min(2, message('Enter the full name')).max(100),
      email: z.string().trim().min(1, message('Email is required')).email(message('Enter a valid email address')),
      password: password(),
      confirmPassword: z.string().min(1, message('Confirm your password')),
      role: z.enum(['citizen', 'moderator', 'admin']).default('citizen'),
      locality: z.string().trim().max(160).optional().default(''),
      upazila: z.string().trim().max(120).optional().default(''),
      isVerified: z.boolean().default(true),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: message('Passwords do not match'),
      path: ['confirmPassword'],
    });

export const createReportSchema = () =>
  z
    .object({
      title: z.string().trim().min(8, message('Give a descriptive title (at least 8 characters)')).max(160),
      description: z
        .string()
        .trim()
        .min(20, message('Describe the issue in at least 20 characters'))
        .max(8000, message('Description is too long')),
      category: z.string().min(1, message('Choose a category')),
      subcategory: z.string().optional().default(''),
      district: z.string().default('Tangail'),
      upazila: z.string().min(1, message('Choose an upazila')),
      unionOrWard: z.string().trim().max(160).optional().default(''),
      locality: z.string().trim().max(200).optional().default(''),
      latitude: z.number().min(-90).max(90).nullable().optional(),
      longitude: z.number().min(-180).max(180).nullable().optional(),
      dateObserved: z.date({ invalid_type_error: message('Choose the date you observed the issue') }),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
      visibility: z.enum(['public', 'restricted', 'private']).default('public'),
      isSensitive: z.boolean().default(false),
      additionalInfo: z.string().trim().max(3000).optional().default(''),
      images: imageSchema().default([]),
    })
    .refine((data) => (data.latitude == null) === (data.longitude == null), {
      message: message('Select a point on the map or leave the location unset'),
      path: ['latitude'],
    })
    .refine((data) => !(data.isSensitive && data.visibility === 'public'), {
      message: message('Sensitive reports must use restricted or private visibility'),
      path: ['visibility'],
    });

export const createProfileSchema = () =>
  z.object({
    name: z.string().trim().min(2, message('Enter your name')).max(100),
    locality: z.string().trim().max(160).optional().default(''),
    upazila: z.string().trim().max(120).optional().default(''),
    phone: z.string().trim().max(30).optional().default(''),
    privacy: z.object({
      showEmail: z.boolean().default(false),
      showLocation: z.boolean().default(true),
    }),
  });

export const createPasswordChangeSchema = () =>
  z
    .object({
      currentPassword: z.string().min(1, message('Enter your current password')),
      newPassword: password(),
      confirmPassword: z.string().min(1, message('Confirm your new password')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: message('Passwords do not match'),
      path: ['confirmPassword'],
    });

export const createCategorySchema = () =>
  z.object({
    name: z.string().trim().min(2, message('Enter a category name')).max(100),
    // Blank is allowed — the server generates the slug from the name.
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .refine((value) => value === '' || /^[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*$/u.test(value), message('Use lowercase letters, numbers and hyphens'))
      .optional()
      .default(''),
    description: z.string().trim().max(500).optional().default(''),
    icon: z.string().min(1, message('Choose an icon')),
    parentCategory: z.string().optional().default(''),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).default(0),
  });

export const createStatusUpdateSchema = () =>
  z.object({
    status: z.string().min(1, message('Choose a status')),
    message: z.string().trim().max(1000).optional().default(''),
    note: z.string().trim().max(2000).optional().default(''),
  });

export const createAbuseSchema = () =>
  z.object({
    reason: z.string().trim().min(5, message('Tell us briefly why this should be reviewed')).max(500),
  });

// Backward-compatible static exports (initial language snapshot).
export const loginSchema = createLoginSchema();
export const registerSchema = createRegisterSchema();
export const reportSchema = createReportSchema();
export const reportEditSchema = reportSchema;
export const profileSchema = createProfileSchema();
export const passwordChangeSchema = createPasswordChangeSchema();
export const categorySchema = createCategorySchema();
export const statusUpdateSchema = createStatusUpdateSchema();
export const abuseSchema = createAbuseSchema();
