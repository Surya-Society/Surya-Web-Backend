// packages/server-admin/src/api/solutions/solutions.controller.ts
import { Request, Response, NextFunction } from 'express';
import solutionsService from './solutions.service.js';
import { 
  CreateSolutionSchema, 
  UpdateSolutionSchema,
  GetSolutionsQuerySchema 
} from './solutions.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ─── HELPERS ────────────────────────────────────────────────────────────

/**
 * Extrait un ID d'un paramètre qui peut être string | string[]
 */
const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Nettoie les données pour éviter les problèmes de type null
 */
const cleanSolutionData = (data: any): any => {
  const cleaned = { ...data };
  
  // Remplacer null par undefined pour demoVideo
  if (cleaned.demoVideo === null) {
    cleaned.demoVideo = undefined;
  }
  
  // Remplacer null par undefined pour availabilityDate
  if (cleaned.availabilityDate === null) {
    cleaned.availabilityDate = undefined;
  }
  
  return cleaned;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

/**
 * Récupère toutes les solutions
 */
export const getSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetSolutionsQuerySchema.parse(req.query);
    const result = await solutionsService.getSolutions({
      status: query.status,
      type: query.type,
      limit: query.limit,
      offset: query.offset,
    });

    res.json({
      success: true,
      data: result.data,
      meta: result.meta,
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

/**
 * Récupère une solution par son ID
 */
export const getSolutionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const solutionId = extractId(id);
    
    if (!solutionId) {
      return res.status(400).json({
        success: false,
        message: 'ID de solution invalide',
      });
    }
    
    const solution = await solutionsService.getSolutionById(solutionId);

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

/**
 * Crée une nouvelle solution
 */
export const createSolution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateSolutionSchema.parse(req.body);
    const user = (req as any).user;
    
    // Nettoyer les données
    const cleanedData = cleanSolutionData(validatedData);
    
    const solution = await solutionsService.createSolution({
      ...cleanedData,
      createdBy: user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Solution créée avec succès',
      data: solution,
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

/**
 * Met à jour une solution
 */
export const updateSolution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const solutionId = extractId(id);
    
    if (!solutionId) {
      return res.status(400).json({
        success: false,
        message: 'ID de solution invalide',
      });
    }
    
    const validatedData = UpdateSolutionSchema.parse(req.body);
    const user = (req as any).user;

    // Nettoyer les données
    const cleanedData = cleanSolutionData(validatedData);

    const solution = await solutionsService.updateSolution(solutionId, {
      ...cleanedData,
      updatedBy: user?.id,
    });

    if (!solution) {
      return res.status(404).json({
        success: false,
        message: 'Solution non trouvée',
      });
    }

    res.json({
      success: true,
      message: 'Solution mise à jour avec succès',
      data: solution,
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

/**
 * Supprime une solution
 */
export const deleteSolution = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const solutionId = extractId(id);
    
    if (!solutionId) {
      return res.status(400).json({
        success: false,
        message: 'ID de solution invalide',
      });
    }
    
    const solution = await solutionsService.deleteSolution(solutionId);

    if (!solution) {
      return res.status(404).json({
        success: false,
        message: 'Solution non trouvée',
      });
    }

    res.json({
      success: true,
      message: 'Solution supprimée avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réorganise l'ordre des solutions
 */
export const reorderSolutions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({
        success: false,
        message: 'La liste des IDs est requise',
      });
    }

    await solutionsService.reorderSolutions(ids);

    res.json({
      success: true,
      message: 'Ordre mis à jour avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les solutions publiques (pour le site web)
 */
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