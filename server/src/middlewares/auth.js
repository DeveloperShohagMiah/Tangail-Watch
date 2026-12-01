import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

export const COOKIE_NAME = 'tw_token';

const cookieOptions = {
  httpOnly: true,
  sameSite: config.isProduction ? 'none' : 'lax',
  secure: config.isProduction,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

export function signToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions);
}

export function clearAuthCookie(res) {
  res.cookie(COOKIE_NAME, '', { ...cookieOptions, maxAge: 0 });
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw ApiError.unauthorized('You must be signed in to access this resource');

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Your session is invalid or has expired');
  }

  const user = await User.findById(decoded.id).select('+password +passwordChangedAt');
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  if (user.isSuspended) throw ApiError.forbidden('This account has been suspended');
  if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
    throw ApiError.unauthorized('Your password changed. Please sign in again.');
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
  return next();
};

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.id);
    if (user && !user.isSuspended) req.user = user;
  } catch {
    // Anonymous access is allowed on public endpoints.
  }
  return next();
});
