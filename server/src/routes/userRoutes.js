import { Router } from 'express';
import {
  updateProfile,
  changePassword,
  updateProfileImage,
  deleteAccount,
} from '../controllers/userController.js';
import { profileSchema, changePasswordSchema } from '../validators/schemas.js';
import { validate } from '../middlewares/validate.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingleImage } from '../middlewares/upload.js';

const router = Router();
router.use(protect);

router.patch('/me/profile', validate(profileSchema), updateProfile);
router.patch('/me/password', validate(changePasswordSchema), changePassword);
router.patch('/me/avatar', uploadSingleImage, updateProfileImage);
router.delete('/me', deleteAccount);

export default router;
