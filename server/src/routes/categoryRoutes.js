import { Router } from 'express';
import { listCategories, getCategory } from '../controllers/categoryController.js';
import { optionalAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/', optionalAuth, listCategories);
router.get('/:id', getCategory);

export default router;
