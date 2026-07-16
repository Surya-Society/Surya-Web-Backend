// packages/server-client/src/api/solutions/solutions.controller.ts
import { Request, Response, NextFunction } from 'express';
import solutionsService from './solutions.service.js';

// ─── HELPERS ────────────────────────────────────────────────────────────

const extractParam = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getPublicSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const solutions = await solutionsService.getPublicSolutions();

    res.json({
      success: true,
      data: solutions,
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const solutions = await solutionsService.getFeaturedSolutions();

    res.json({
      success: true,
      data: solutions,
    });
  } catch (error) {
    next(error);
  }
};

export const getAvailableSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const solutions = await solutionsService.getAvailableSolutions();

    res.json({
      success: true,
      data: solutions,
    });
  } catch (error) {
    next(error);
  }
};

export const getComingSoonSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const solutions = await solutionsService.getComingSoonSolutions();

    res.json({
      success: true,
      data: solutions,
    });
  } catch (error) {
    next(error);
  }
};

export const getSolutionsByType = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.params;
    const typeParam = extractParam(type);
    
    if (!typeParam) {
      return res.status(400).json({
        success: false,
        message: 'Type de solution invalide',
      });
    }
    
    const solutions = await solutionsService.getSolutionsByType(typeParam);

    res.json({
      success: true,
      data: solutions,
    });
  } catch (error) {
    next(error);
  }
};

export const getSolutionByName = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.params;
    const nameParam = extractParam(name);
    const decodedName = decodeURIComponent(nameParam);
    
    if (!decodedName) {
      return res.status(400).json({
        success: false,
        message: 'Nom de solution invalide',
      });
    }
    
    const solution = await solutionsService.getSolutionByName(decodedName);

    if (!solution) {
      return res.status(404).json({
        success: false,
        message: 'Solution non trouvée',
      });
    }

    res.json({
      success: true,
      data: solution,
    });
  } catch (error) {
    next(error);
  }
};