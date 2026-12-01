import crypto from 'crypto';
import { config } from '../config/env.js';

/** Generate a URL-safe, high-entropy reset token and its stored hash. */
export function createResetToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashResetToken(token) };
}

export function hashResetToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function resetTokenExpiry() {
  return new Date(Date.now() + config.passwordResetTtlMinutes * 60 * 1000);
}
