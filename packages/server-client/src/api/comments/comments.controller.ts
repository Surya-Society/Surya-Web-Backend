import { Request, Response, NextFunction } from 'express';
import commentsService from './comments.service.js';
import { CreateCommentSchema, GetCommentsQuerySchema } from './comments.validator.js';
import { ZodError, ZodIssue } from 'zod';

// ─── HELPERS ────────────────────────────────────────────────────────────

/**
 * Extrait un ID d'un paramètre qui peut être string | string[]
 */
const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Nettoie les données pour éviter les problèmes de type
 */
const cleanCommentData = (data: any): any => {
  const cleaned = { ...data };
  
  // Remplacer null par undefined pour rating
  if (cleaned.rating === null) {
    cleaned.rating = undefined;
  }
  
  // Remplacer null par undefined pour eventId
  if (cleaned.eventId === null) {
    cleaned.eventId = undefined;
  }
  
  // Si eventId est une chaîne vide, le passer à undefined
  if (cleaned.eventId === '') {
    cleaned.eventId = undefined;
  }
  
  return cleaned;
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

/**
 * Récupère les commentaires publics (approuvés)
 */
export const getPublicComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetCommentsQuerySchema.parse(req.query);
    const result = await commentsService.getPublicComments({
      eventId: query.eventId || undefined,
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
 * Crée un nouveau commentaire (public)
 */
export const createComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateCommentSchema.parse(req.body);
    
    // Nettoyer les données pour éviter les problèmes de type
    const cleanedData = {
      author: validatedData.author,
      email: validatedData.email,
      content: validatedData.content,
      rating: validatedData.rating || undefined,
      eventId: validatedData.eventId || undefined,
    };
    
    // Nettoyer les données (gère null -> undefined)
    const finalData = cleanCommentData(cleanedData);
    
    const comment = await commentsService.createComment(finalData);

    res.status(201).json({
      success: true,
      message: 'Votre commentaire a été envoyé et sera publié après validation.',
      data: comment,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }

    // Erreur personnalisée (ex: événement non trouvé)
    if (error instanceof Error && error.message === 'Événement non trouvé') {
      return res.status(404).json({
        success: false,
        message: 'Événement non trouvé',
      });
    }

    next(error);
  }
};

/**
 * Récupère un commentaire par son ID
 */
export const getCommentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const commentId = extractId(id);
    
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire invalide',
      });
    }
    
    const comment = await commentsService.getCommentById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé',
      });
    }

    res.json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};