import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

const base = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again shortly.' },
};

export const authLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: config.isProduction ? 10 : 100,
  skipSuccessfulRequests: true,
});

// Count every attempt (including "successful" generic responses) so reset
// endpoints cannot be used for email enumeration or token guessing.
export const passwordResetLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: config.isProduction ? 5 : 50,
});

export const submitLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: config.isProduction ? 6 : 60,
});

export const apiLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: config.isProduction ? 300 : 2000,
});
