// packages/server-admin/src/api/news/news.routes.ts
import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/auth.js';
import {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  getPublicNews,
} from './news.controller.js';

const router = Router();

// Routes publiques
router.get('/public', getPublicNews);

// Routes admin (protégées)
router.use(authMiddleware);
router.get('/', getNews);
router.get('/:id', getNewsById);
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), createNews);
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), updateNews);
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteNews);

export default router;