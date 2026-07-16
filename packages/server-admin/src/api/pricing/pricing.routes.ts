import { Router } from 'express';
import {
  getAllPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  duplicatePlan,
  getPricingStats,
} from './pricing.controller.js';

const router = Router();

router.get('/', getAllPlans);
router.get('/stats', getPricingStats);
router.get('/:id', getPlanById);

router.post('/', createPlan);
router.post('/:id/duplicate', duplicatePlan);

router.put('/:id', updatePlan);

router.delete('/:id', deletePlan);

export default router;