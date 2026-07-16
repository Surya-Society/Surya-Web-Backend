import { Router } from 'express';
import {
  getAllMessages,
  getMessageById,
  updateMessage,
  markAsRead,
  archiveMessage,
  deleteMessage,
  getMessagesStats,
} from './messages.controller.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes réservées aux admin
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

router.get('/', getAllMessages);
router.get('/stats', getMessagesStats);
router.get('/:id', getMessageById);

router.put('/:id', updateMessage);

router.patch('/:id/read', markAsRead);
router.patch('/:id/archive', archiveMessage);

router.delete('/:id', deleteMessage);

export default router;