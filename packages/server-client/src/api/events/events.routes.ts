import { Router } from 'express';
import {
  getEvents,
  getEventById,
  getFeaturedEvents,
  getUpcomingEvents,
} from './events.controller.js';

const router = Router();

router.get('/', getEvents);
router.get('/featured', getFeaturedEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/:id', getEventById);

export default router;