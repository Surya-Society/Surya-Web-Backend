import { Router } from 'express';
import {
  getContactSettings,
  updateContactSettings,
} from './contact.controller.js';
import { authMiddleware, requireRole } from '../../middleware/auth.js';

const router = Router();

// Route publique
router.get('/', getContactSettings);

// Route admin (protégée)
router.put('/', authMiddleware, requireRole('SUPER_ADMIN', 'ADMIN'), updateContactSettings);

export default router;