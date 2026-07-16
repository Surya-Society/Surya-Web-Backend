import { Router } from 'express';
import {
  getPublicComments,
  createComment,
  getCommentById,
} from './comments.controller.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// Routes publiques
router.get('/', getPublicComments);
router.get('/:id', getCommentById);

// Route protégée par rate limiting pour éviter le spam
router.post('/', limiter, createComment);

export default router;