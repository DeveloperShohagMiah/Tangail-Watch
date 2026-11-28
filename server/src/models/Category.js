import mongoose from 'mongoose';
import { CATEGORY_ICONS } from '../utils/constants.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    icon: { type: String, default: 'circle-help', enum: CATEGORY_ICONS },
    parentCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

categorySchema.index({ name: 'text', description: 'text' });

const Category = mongoose.model('Category', categorySchema);
export default Category;
