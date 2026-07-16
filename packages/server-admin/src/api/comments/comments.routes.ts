import { Router } from 'express';
import {
  getAllComments,
  getCommentById,
  createComment,
  updateComment,
  approveComment,
  rejectComment,
  deleteComment,
  bulkAction,
  getCommentsStats,
} from './comments.controller.js';

const router = Router();

router.get('/', getAllComments);
router.get('/stats', getCommentsStats);
router.get('/:id', getCommentById);

router.post('/', createComment);
router.post('/bulk', bulkAction);

router.put('/:id', updateComment);

router.patch('/:id/approve', approveComment);
router.patch('/:id/reject', rejectComment);

router.delete('/:id', deleteComment);

export default router;