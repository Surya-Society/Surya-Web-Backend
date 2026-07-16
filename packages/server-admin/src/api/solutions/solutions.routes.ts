// packages/server-admin/src/api/solutions/solutions.routes.ts
import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/auth.js';
import {
  getSolutions,
  getSolutionById,
  createSolution,
  updateSolution,
  deleteSolution,
  reorderSolutions,
  getPublicSolutions,
} from './solutions.controller.js';

const router = Router();

// Routes publiques
router.get('/public', getPublicSolutions);

// Routes admin (protégées)
router.use(authMiddleware);
router.get('/', getSolutions);
router.get('/:id', getSolutionById);
router.post('/', requireRole('SUPER_ADMIN', 'ADMIN'), createSolution);
router.put('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), updateSolution);
router.delete('/:id', requireRole('SUPER_ADMIN', 'ADMIN'), deleteSolution);
router.post('/reorder', requireRole('SUPER_ADMIN', 'ADMIN'), reorderSolutions);

export default router;