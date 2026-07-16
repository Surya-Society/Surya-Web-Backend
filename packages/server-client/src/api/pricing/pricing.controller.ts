// packages/server-client/src/api/pricing/pricing.controller.ts
import { Request, Response, NextFunction } from 'express';
import pricingService from './pricing.service.js';

export const getPricingPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plans = await pricingService.getPublicPlans();
    res.json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

export const getPricingPlanById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const planId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : '';
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'ID de plan invalide',
      });
    }
    
    const plan = await pricingService.getPublicPlanById(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan non trouvé',
      });
    }

    res.json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// ✅ Nouvelle fonction pour les statistiques
export const getPricingStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await pricingService.getPricingStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};