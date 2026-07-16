// packages/server-client/src/api/solutions/solutions.routes.ts
import { Router } from 'express';
import { 
  getPublicSolutions,
  getFeaturedSolutions,
  getAvailableSolutions,
  getComingSoonSolutions,
  getSolutionsByType,
  getSolutionByName,
} from './solutions.controller.js';

const router = Router();

// Routes publiques
router.get('/public', getPublicSolutions);
router.get('/featured', getFeaturedSolutions);
router.get('/available', getAvailableSolutions);
router.get('/coming-soon', getComingSoonSolutions);
router.get('/type/:type', getSolutionsByType);
router.get('/name/:name', getSolutionByName);

export default router;