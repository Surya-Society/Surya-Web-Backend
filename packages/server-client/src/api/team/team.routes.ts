// packages/server-client/src/api/team/team.routes.ts
import { Router } from 'express';
import {
  getTeamMembers,
  getTeamMemberById,
  getFounders,
  getMembersByRole,
} from './team.controller.js';

const router = Router();

// ⚠️ IMPORTANT: L'ordre des routes est crucial !
// Les routes spécifiques doivent être définies AVANT les routes avec paramètres

// Routes publiques
router.get('/', getTeamMembers);           // GET /api/team
router.get('/founders', getFounders);      // GET /api/team/founders
router.get('/role/:role', getMembersByRole); // GET /api/team/role/:role
router.get('/:id', getTeamMemberById);     // GET /api/team/:id (doit être en dernier)

export default router;