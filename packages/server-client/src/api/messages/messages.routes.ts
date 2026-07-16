// packages/server-client/src/api/messages/messages.routes.ts
import { Router } from 'express';
import { 
  createMessage,
  getMessages,
  getMessageById,
  updateMessage,
  markAsRead,
  archiveMessage,
  deleteMessage,
  getMessageStats,
} from './messages.controller.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// Routes publiques
router.post('/', limiter, createMessage);

// Routes pour le frontend (messages publics)
router.get('/', limiter, getMessages);
router.get('/stats', limiter, getMessageStats);
router.get('/:id', limiter, getMessageById);

export default router;