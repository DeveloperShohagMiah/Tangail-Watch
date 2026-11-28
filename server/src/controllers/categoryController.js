import Category from '../models/Category.js';
import Report from '../models/Report.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const listCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.user && ['admin', 'moderator'].includes(req.user.role) && req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
  const parents = categories.map((category) => ({
    ...category,
    id: category._id.toString(),
    subcategories: categories
      .filter((child) => child.parentCategory?.toString() === category._id.toString())
      .map((child) => ({ ...child, id: child._id.toString() })),
  }));

  sendSuccess(res, parents.filter((category) => !category.parentCategory), 'Categories retrieved');
});

export const getCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const category = await Category.findOne({ $or: [{ _id: id }, { slug: id }] });
  if (!category) throw ApiError.notFound('Category not found');
  sendSuccess(res, { category }, 'Category retrieved');
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, description, icon, parentCategory, isActive, sortOrder } = req.body;
  const finalSlug = slug?.trim() || slugify(name);
  if (await Category.exists({ slug: finalSlug })) throw ApiError.conflict('That slug is already in use');
  if (parentCategory && !(await Category.exists({ _id: parentCategory }))) {
    throw ApiError.badRequest('Parent category does not exist');
  }

  const category = await Category.create({
    name,
    slug: finalSlug,
    description,
    icon,
    parentCategory: parentCategory || null,
    isActive,
    sortOrder,
  });
  sendSuccess(res, { category }, 'Category created', 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  if (req.body.slug && req.body.slug !== category.slug) {
    if (await Category.exists({ slug: req.body.slug })) throw ApiError.conflict('That slug is already in use');
  }
  if (req.body.parentCategory === category.id) throw ApiError.badRequest('A category cannot be its own parent');

  Object.assign(category, req.body);
  await category.save();
  sendSuccess(res, { category }, 'Category updated');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  const reportCount = await Report.countDocuments({
    $or: [{ category: category._id }, { subcategory: category._id }],
  });
  const childCount = await Category.countDocuments({ parentCategory: category._id });

  if (reportCount || childCount) {
    category.isActive = false;
    await category.save();
    return sendSuccess(
      res,
      { category, deactivated: true },
      'Category has reports or subcategories, so it was deactivated instead of deleted',
    );
  }

  await category.deleteOne();
  return sendSuccess(res, null, 'Category deleted');
});
