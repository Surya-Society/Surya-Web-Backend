import { Request, Response, NextFunction } from 'express';
import pricingService from './pricing.service.js';
import {
  CreatePricingSchema,
  UpdatePricingSchema,
} from './pricing.validator.js';
import { ZodError, ZodIssue } from 'zod';

// ─── HELPERS ────────────────────────────────────────────────────────────

/**
 * Extrait un ID d'un paramètre qui peut être string | string[]
 */
const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Formate les erreurs Zod pour l'API
 */
const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getAllPlans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const plans = await pricingService.getAllPlans();
    res.json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlanById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const planId = extractId(id);
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'ID de plan invalide',
      });
    }
    
    const plan = await pricingService.getPlanById(planId);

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

export const createPlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreatePricingSchema.parse(req.body);
    const plan = await pricingService.createPlan(validatedData);

    res.status(201).json({
      success: true,
      message: 'Plan tarifaire créé avec succès',
      data: plan,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const updatePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const planId = extractId(id);
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'ID de plan invalide',
      });
    }
    
    const validatedData = UpdatePricingSchema.parse(req.body);
    const plan = await pricingService.updatePlan(planId, validatedData);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan non trouvé',
      });
    }

    res.json({
      success: true,
      message: 'Plan tarifaire mis à jour',
      data: plan,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const deletePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const planId = extractId(id);
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'ID de plan invalide',
      });
    }
    
    await pricingService.deletePlan(planId);

    res.json({
      success: true,
      message: 'Plan tarifaire supprimé',
    });
  } catch (error) {
    next(error);
  }
};

export const duplicatePlan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const planId = extractId(id);
    
    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'ID de plan invalide',
      });
    }
    
    const plan = await pricingService.duplicatePlan(planId);

    res.status(201).json({
      success: true,
      message: 'Plan tarifaire dupliqué',
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

export const getPricingStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await pricingService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};