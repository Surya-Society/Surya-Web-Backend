import { Router } from 'express';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  duplicateEvent,
  bulkAction,
  getEventsStats,
} from './events.controller.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes accessibles aux admins et éditeurs
router.get('/', getAllEvents);
router.get('/stats', getEventsStats);
router.get('/:id', getEventById);

// Routes réservées aux admins (création, modification, suppression)
router.use(requireRole('SUPER_ADMIN', 'ADMIN'));

router.post('/', createEvent);
router.post('/bulk', bulkAction);
router.post('/:id/duplicate', duplicateEvent);

router.put('/:id', updateEvent);

router.delete('/:id', deleteEvent);

export default router;