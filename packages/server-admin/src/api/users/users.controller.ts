import { Request, Response, NextFunction } from 'express';
import usersService from './users.service.js';
import {
  CreateUserSchema,
  UpdateUserSchema,
  GetUsersQuerySchema,
  BulkActionSchema,
} from './users.validator.js';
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

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetUsersQuerySchema.parse(req.query);
    const result = await usersService.getAllUsers({
      role: query.role,
      status: query.status,
      search: query.search,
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

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = extractId(id);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur invalide',
      });
    }
    
    const user = await usersService.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateUserSchema.parse(req.body);
    
    // Nettoyer les données pour éviter les problèmes de type
    const cleanedData = {
      ...validatedData,
      avatar: validatedData.avatar || undefined,
    };
    
    const user = await usersService.createUser(cleanedData);

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: user,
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

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = extractId(id);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur invalide',
      });
    }
    
    const validatedData = UpdateUserSchema.parse(req.body);
    
    // Nettoyer les données pour éviter les problèmes de type
    const cleanedData = {
      ...validatedData,
      avatar: validatedData.avatar || undefined,
    };
    
    const user = await usersService.updateUser(userId, cleanedData);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur mis à jour',
      data: user,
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

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = extractId(id);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur invalide',
      });
    }
    
    await usersService.deleteUser(userId);

    res.json({
      success: true,
      message: 'Utilisateur supprimé',
    });
  } catch (error) {
    next(error);
  }
};

export const blockUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = extractId(id);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur invalide',
      });
    }
    
    const user = await usersService.blockUser(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur bloqué',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const activateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = extractId(id);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur invalide',
      });
    }
    
    const user = await usersService.activateUser(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur activé',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const bulkAction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = BulkActionSchema.parse(req.body);
    const { ids, action } = validatedData;

    if (action === 'delete') {
      await usersService.deleteManyUsers(ids);
      res.json({
        success: true,
        message: `${ids.length} utilisateur(s) supprimé(s)`,
      });
    } else if (action === 'block') {
      for (const id of ids) {
        await usersService.blockUser(id);
      }
      res.json({
        success: true,
        message: `${ids.length} utilisateur(s) bloqué(s)`,
      });
    } else if (action === 'activate') {
      for (const id of ids) {
        await usersService.activateUser(id);
      }
      res.json({
        success: true,
        message: `${ids.length} utilisateur(s) activé(s)`,
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Action invalide',
      });
    }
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

export const getUsersStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await usersService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};