import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { signToken, setAuthCookie, clearAuthCookie, COOKIE_NAME } from '../middlewares/auth.js';
import { config } from '../config/env.js';
import { createResetToken, hashResetToken, resetTokenExpiry } from '../utils/resetToken.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import { notifyUser } from '../services/notificationService.js';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, locality, upazila } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  if (await User.exists({ email: normalizedEmail })) {
    throw ApiError.conflict('An account with that email already exists');
  }

  const user = await User.create({ name, email: normalizedEmail, password, locality, upazila });
  const token = signToken(user);
  setAuthCookie(res, token);

  sendSuccess(res, { user: user.toPublicJSON() }, 'Account created successfully', 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (user.isSuspended) throw ApiError.forbidden('This account has been suspended');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  const cookieOptions = {
    httpOnly: true,
    sameSite: config.isProduction ? 'none' : 'lax',
    secure: config.isProduction,
    path: '/',
    maxAge: req.body.rememberMe ? 30 * 24 * 60 * 60 * 1000 : COOKIE_MAX_AGE,
  };
  res.cookie(COOKIE_NAME, token, cookieOptions);

  sendSuccess(res, { user: user.toPublicJSON() }, 'Signed in successfully');
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  sendSuccess(res, null, 'Signed out successfully');
});

export const me = asyncHandler(async (req, res) => {
  sendSuccess(res, { user: req.user.toPublicJSON() }, 'Current user');
});

/** Always returns the same message so accounts cannot be enumerated. */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    sendSuccess(res, { delivered: false }, 'If an account exists, a reset link has been sent.');
    return;
  }

  const { token, hash } = createResetToken();
  user.passwordResetTokenHash = hash;
  user.passwordResetExpires = resetTokenExpiry();
  await user.save({ validateBeforeSave: false });

  const baseUrl = config.clientUrl.split(',')[0].trim().replace(/\/$/, '');
  const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
  const result = await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl });

  const data = { delivered: result.delivered };
  // In development (no SMTP) surface the link so the flow can be exercised.
  if (!result.delivered && !config.isProduction) {
    data.devToken = token;
    data.devResetUrl = resetUrl;
  }

  sendSuccess(res, data, 'If an account exists, a reset link has been sent.');
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({
    passwordResetTokenHash: hashResetToken(token),
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpires +passwordChangedAt');

  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired');

  user.password = password;
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  user.passwordChangedAt = new Date();
  await user.save();

  await notifyUser({
    recipient: user._id,
    title: 'Password changed',
    message: 'Your Tangail Watch password was reset. If this was not you, contact an administrator.',
    type: 'system',
  });

  clearAuthCookie(res);
  sendSuccess(res, null, 'Password reset successfully. Please sign in again.');
});
