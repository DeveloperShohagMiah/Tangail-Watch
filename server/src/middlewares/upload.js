import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGES } from '../utils/constants.js';

const storage = multer.memoryStorage();

const imageFilter = (_req, file, cb) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return cb(new ApiError(400, 'Only JPEG, PNG and WebP images are allowed'));
  }
  return cb(null, true);
};

export const uploadImages = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: MAX_IMAGES },
  fileFilter: imageFilter,
}).array('images', MAX_IMAGES);

export const uploadSingleImage = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: imageFilter,
}).single('image');
