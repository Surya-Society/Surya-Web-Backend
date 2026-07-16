// packages/server-admin/src/api/news/news.controller.ts
import { Request, Response, NextFunction } from 'express';
import newsService from './news.service.js';
import { 
  CreateNewsSchema, 
  UpdateNewsSchema,
  GetNewsQuerySchema 
} from './news.validator.js';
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
const cleanNewsData = (data: any): any => {
  const cleaned = { ...data };
  
  // Remplacer null par undefined pour image
  if (cleaned.image === null) {
    cleaned.image = undefined;
  }
  
  // Remplacer null par undefined pour videoUrl
  if (cleaned.videoUrl === null) {
    cleaned.videoUrl = undefined;
  }
  
  // Remplacer null par undefined pour publishedAt
  if (cleaned.publishedAt === null) {
    cleaned.publishedAt = undefined;
  }
  
  return cleaned;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetNewsQuerySchema.parse(req.query);
    const result = await newsService.getNews({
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

export const getNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const newsId = extractId(id);
    
    if (!newsId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'actualité invalide',
      });
    }
    
    const news = await newsService.getNewsById(newsId);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Actualité non trouvée',
      });
    }

    res.json({
      success: true,
      data: news,
    });
  } catch (error) {
    next(error);
  }
};

export const createNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateNewsSchema.parse(req.body);
    const user = (req as any).user;
    
    // Nettoyer les données
    const cleanedData = cleanNewsData(validatedData);
    
    const news = await newsService.createNews({
      ...cleanedData,
      userId: user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Actualité créée avec succès',
      data: news,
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

export const updateNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const newsId = extractId(id);
    
    if (!newsId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'actualité invalide',
      });
    }
    
    const validatedData = UpdateNewsSchema.parse(req.body);
    const user = (req as any).user;

    // Nettoyer les données
    const cleanedData = cleanNewsData(validatedData);

    const news = await newsService.updateNews(newsId, {
      ...cleanedData,
      updatedBy: user?.id,
    });

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Actualité non trouvée',
      });
    }

    res.json({
      success: true,
      message: 'Actualité mise à jour avec succès',
      data: news,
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

export const deleteNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const newsId = extractId(id);
    
    if (!newsId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'actualité invalide',
      });
    }
    
    const news = await newsService.deleteNews(newsId);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'Actualité non trouvée',
      });
    }

    res.json({
      success: true,
      message: 'Actualité supprimée avec succès',
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit } = req.query;
    const limitNumber = limit ? parseInt(limit as string, 10) : 6;
    const news = await newsService.getPublicNews(limitNumber);
    res.json({
      success: true,
      data: news,
    });
  } catch (error) {
    next(error);
  }
};