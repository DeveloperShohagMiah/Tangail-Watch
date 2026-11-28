import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { uploadImageBuffer, deleteImage, isCloudinaryConfigured } from '../config/cloudinary.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, locality, upazila, phone, privacy } = req.body;
  if (name !== undefined) user.name = name;
  if (locality !== undefined) user.locality = locality;
  if (upazila !== undefined) user.upazila = upazila;
  if (phone !== undefined) user.phone = phone;
  if (privacy) {
    user.privacy = {
      showEmail: privacy.showEmail ?? user.privacy?.showEmail ?? false,
      showLocation: privacy.showLocation ?? user.privacy?.showLocation ?? true,
    };
  }
  await user.save();
  sendSuccess(res, { user: user.toPublicJSON(), privacy: user.privacy }, 'Profile updated');
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  if (req.body.currentPassword === req.body.newPassword) {
    throw ApiError.badRequest('New password must be different from the current password');
  }
  user.password = req.body.newPassword;
  await user.save();
  sendSuccess(res, null, 'Password changed successfully');
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image was provided');
  if (!isCloudinaryConfigured) {
    throw new ApiError(503, 'Profile photo uploads are unavailable until Cloudinary is configured.');
  }

  const user = await User.findById(req.user._id);
  let uploaded;
  try {
    uploaded = await uploadImageBuffer(req.file.buffer, 'tangail-watch/avatars');
  } catch {
    throw new ApiError(502, 'Image upload failed');
  }
  await deleteImage(user.profileImagePublicId);
  user.profileImage = uploaded.url;
  user.profileImagePublicId = uploaded.publicId;
  await user.save();
  sendSuccess(res, { profileImage: user.profileImage }, 'Profile photo updated');
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  await deleteImage(user.profileImagePublicId);
  await user.deleteOne();
  res.clearCookie('tw_token', { path: '/' });
  sendSuccess(res, null, 'Account deleted');
});
