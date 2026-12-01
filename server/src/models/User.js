import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      maxlength: 254,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ROLES, default: 'citizen', index: true },
    profileImage: { type: String, default: null },
    profileImagePublicId: { type: String, default: null, select: false },
    locality: { type: String, default: '', trim: true, maxlength: 160 },
    upazila: { type: String, default: '', trim: true, maxlength: 120 },
    phone: { type: String, default: '', trim: true, maxlength: 30 },
    isVerified: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false, index: true },
    privacy: {
      showEmail: { type: Boolean, default: false },
      showLocation: { type: Boolean, default: true },
    },
    lastLoginAt: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null, select: false, index: true },
    passwordResetTokenHash: { type: String, default: null, select: false, index: true },
    passwordResetExpires: { type: Date, default: null, select: false },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

/** Never leak sensitive fields through API responses. */
userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    profileImage: this.profileImage,
    locality: this.locality,
    upazila: this.upazila,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
