import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { signToken, setAuthCookie, clearAuthCookie, COOKIE_NAME } from '../middlewares/auth.js';
import { config } from '../config/env.js';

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
