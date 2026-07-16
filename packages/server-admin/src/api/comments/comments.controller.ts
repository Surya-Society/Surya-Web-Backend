// packages/server-admin/src/api/comments/comments.controller.ts
import { Request, Response, NextFunction } from 'express';
import commentsService from './comments.service.js';
import {
  CreateCommentSchema,
  UpdateCommentSchema,
  GetCommentsQuerySchema,
  BulkActionSchema,
} from './comments.validator.js';
import { ZodError } from 'zod';
import { CommentStatus } from '../../../../../generated/prisma';

// ─── HELPER POUR CONVERTIR LES BIGINT ──────────────────────────────

const convertBigInt = (value: unknown): unknown => {
  if (typeof value === 'bigint') {
    return Number(value);
  }
  if (Array.isArray(value)) {
    return value.map(convertBigInt);
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = convertBigInt(val);
    }
    return result;
  }
  return value;
};

// ─── HELPERS ────────────────────────────────────────────────────────────

const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

const formatZodErrors = (error: ZodError) => {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getAllComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetCommentsQuerySchema.parse(req.query);
    
    const status = query.status && query.status !== 'all' 
      ? query.status.toUpperCase() as CommentStatus 
      : query.status;
    
    const result = await commentsService.getAllComments({
      status: status,
      eventId: query.eventId || undefined,
      limit: query.limit,
      offset: query.offset,
      search: query.search,
    });

    res.json({
      success: true,
      data: convertBigInt(result.data),
      meta: convertBigInt(result.meta),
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
      data: convertBigInt(comment),
    });
  } catch (error) {
    next(error);
  }
};

export const createComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateCommentSchema.parse(req.body);
    
    const cleanedData = {
      author: validatedData.author,
      email: validatedData.email,
      content: validatedData.content,
      rating: validatedData.rating || undefined,
      eventId: validatedData.eventId || undefined,
    };
    
    const comment = await commentsService.createComment(cleanedData);

    res.status(201).json({
      success: true,
      message: 'Commentaire créé avec succès',
      data: convertBigInt(comment),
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

export const updateComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const commentId = extractId(id);
    
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire invalide',
      });
    }
    
    const validatedData = UpdateCommentSchema.parse(req.body);
    
    const cleanedData: any = {};
    
    if (validatedData.content !== undefined) cleanedData.content = validatedData.content;
    if (validatedData.rating !== undefined && validatedData.rating !== null) {
      cleanedData.rating = validatedData.rating;
    }
    if (validatedData.status) {
      cleanedData.status = validatedData.status.toUpperCase() as CommentStatus;
    }
    
    const comment = await commentsService.updateComment(commentId, cleanedData);

    res.json({
      success: true,
      message: 'Commentaire mis à jour',
      data: convertBigInt(comment),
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

export const approveComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const commentId = extractId(id);
    
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire invalide',
      });
    }
    
    const comment = await commentsService.approveComment(commentId);

    res.json({
      success: true,
      message: 'Commentaire approuvé',
      data: convertBigInt(comment),
    });
  } catch (error) {
    next(error);
  }
};

export const rejectComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const commentId = extractId(id);
    
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire invalide',
      });
    }
    
    const comment = await commentsService.rejectComment(commentId);

    res.json({
      success: true,
      message: 'Commentaire rejeté',
      data: convertBigInt(comment),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const commentId = extractId(id);
    
    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire invalide',
      });
    }
    
    await commentsService.deleteComment(commentId);

    res.json({
      success: true,
      message: 'Commentaire supprimé',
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
      await commentsService.deleteManyComments(ids);
      res.json({
        success: true,
        message: `${ids.length} commentaire(s) supprimé(s)`,
      });
    } else if (action === 'approve') {
      for (const id of ids) {
        await commentsService.approveComment(id);
      }
      res.json({
        success: true,
        message: `${ids.length} commentaire(s) approuvé(s)`,
      });
    } else if (action === 'reject') {
      for (const id of ids) {
        await commentsService.rejectComment(id);
      }
      res.json({
        success: true,
        message: `${ids.length} commentaire(s) rejeté(s)`,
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

export const getCommentsStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await commentsService.getStats();
    res.json({
      success: true,
      data: convertBigInt(stats),
    });
  } catch (error) {
    next(error);
  }
};