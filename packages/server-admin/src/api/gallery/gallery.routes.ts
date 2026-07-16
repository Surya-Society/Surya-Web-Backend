// packages/server-admin/src/api/gallery/gallery.routes.ts
import { Router } from 'express';
import {
  getItems,
  getItemById,
  getItemsBySection,
  createItem,
  updateItem,
  deleteItem,
  reorderItems,
  deleteItemsBySection,
} from './gallery.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/auth.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes principales
router.get('/', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), getItems);
router.get('/section/:section', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), getItemsBySection);
router.get('/:id', requireRole('SUPER_ADMIN', 'ADMIN', 'EDITOR'), getItemById);

// Routes d'écriture (admin seulement)
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), limiter, createItem);
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), limiter, updateItem);
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteItem);
router.post('/section/:section/reorder', requireRole('SUPER_ADMIN', 'ADMIN'), reorderItems);
router.delete('/section/:section', requireRole('SUPER_ADMIN', 'ADMIN'), deleteItemsBySection);

export default router;