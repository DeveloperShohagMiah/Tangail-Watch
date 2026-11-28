import mongoose from 'mongoose';
import multer from 'multer';
import { config } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';

function normalizeError(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, 'Validation failed', details);
  }
  if (error instanceof mongoose.Error.CastError) {
    return new ApiError(400, `Invalid value for ${error.path}`);
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'field';
    return new ApiError(409, `${field} is already in use`);
  }
  if (error instanceof multer.MulterError) {
    return new ApiError(400, `Upload error: ${error.message}`);
  }
  if (error.code === 'UPLOAD_NOT_CONFIGURED' || error.code === 'LIMIT_FILE_SIZE') {
    return new ApiError(503, error.message);
  }

  return new ApiError(500, config.isProduction ? 'Something went wrong' : error.message || 'Server error');
}

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} was not found`));
}

export function errorHandler(error, _req, res, _next) {
  const normalized = normalizeError(error);
  if (normalized.statusCode >= 500 && !config.isProduction) {
    console.error('[error]', error);
  }
  return sendError(res, normalized.statusCode, normalized.message, normalized.details);
}
