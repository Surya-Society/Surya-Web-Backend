import { Router } from 'express';
import {
  getDashboardStats,
  getRecentActivity,
  getEventsStats,
  getTeamStats,
  getUserRoleStats,
  getQuickStats,
} from './stats.controller.js';

const router = Router();

router.get('/dashboard', getDashboardStats);
router.get('/activity', getRecentActivity);
router.get('/events', getEventsStats);
router.get('/team', getTeamStats);
router.get('/users/roles', getUserRoleStats);
router.get('/quick', getQuickStats);

export default router;