import { Router } from 'express';
import {
  getAllMembers,
  getActiveMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
  activateMember,
  deactivateMember,
  reorderMembers,
  bulkAction,
  getTeamStats,
} from './team.controller.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes publiques (pour le site client)
router.get('/public', getActiveMembers);

// Routes admin (protégées)
// Seuls les super_admin et admin peuvent gérer l'équipe
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

router.get('/', getAllMembers);
router.get('/stats', getTeamStats);
router.get('/:id', getMemberById);

router.post('/', createMember);
router.post('/reorder', reorderMembers);
router.post('/bulk', bulkAction);

router.put('/:id', updateMember);

router.patch('/:id/activate', activateMember);
router.patch('/:id/deactivate', deactivateMember);

router.delete('/:id', deleteMember);

export default router;