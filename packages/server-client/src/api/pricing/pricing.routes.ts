// packages/server-client/src/api/pricing/pricing.routes.ts
import { Router } from 'express';
import { 
  getPricingPlans, 
  getPricingPlanById,
  getPricingStats, // ✅ Ajout
} from './pricing.controller.js';

const router = Router();

router.get('/', getPricingPlans);
router.get('/stats', getPricingStats); // ✅ Nouvelle route
router.get('/:id', getPricingPlanById);

export default router;