// src/api/community/community.routes.ts
import { Router } from 'express';
import {
  getMembers,
  getMember,
  createMember,
  blockMember,
  activateMember,
  pendingMember,
  deleteMember,
  getStats,
} from './community.controller.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes réservées aux admin
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

router.get('/', getMembers);
router.get('/stats', getStats);
router.get('/:id', getMember);

router.post('/', createMember);

router.patch('/:id/block', blockMember);
router.patch('/:id/activate', activateMember);
router.patch('/:id/pending', pendingMember);

router.delete('/:id', deleteMember);

export default router;