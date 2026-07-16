import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  blockUser,
  activateUser,
  bulkAction,
  getUsersStats,
} from './users.controller.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes réservées aux super_admin et admin
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

router.get('/', getAllUsers);
router.get('/stats', getUsersStats);
router.get('/:id', getUserById);

router.post('/', createUser);
router.post('/bulk', bulkAction);

router.put('/:id', updateUser);

router.patch('/:id/block', blockUser);
router.patch('/:id/activate', activateUser);

router.delete('/:id', deleteUser);

export default router;