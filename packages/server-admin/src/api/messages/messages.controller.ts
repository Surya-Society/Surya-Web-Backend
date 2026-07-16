import { Request, Response, NextFunction } from 'express';
import messagesService from './messages.service.js';
import {
  GetMessagesQuerySchema,
  UpdateMessageSchema,
} from './messages.validator.js';
import { ZodError, ZodIssue } from 'zod';

const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

const formatZodErrors = (error: ZodError) => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

/**
 * Récupère tous les messages (admin)
 */
export const getAllMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetMessagesQuerySchema.parse(req.query);
    const result = await messagesService.getAllMessages({
      status: query.status === 'all' ? undefined : query.status,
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

/**
 * Récupère un message par son ID
 */
export const getMessageById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const messageId = extractId(id);

    if (!messageId) {
      return res.status(400).json({
        success: false,
        message: 'ID de message invalide',
      });
    }

    const message = await messagesService.getMessageById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé',
      });
    }

    res.json({
      success: true,
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Met à jour un message (réponse, statut)
 */
export const updateMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const messageId = extractId(id);

    if (!messageId) {
      return res.status(400).json({
        success: false,
        message: 'ID de message invalide',
      });
    }

    const validatedData = UpdateMessageSchema.parse(req.body);
    const message = await messagesService.updateMessage(messageId, validatedData);

    res.json({
      success: true,
      message: 'Message mis à jour avec succès',
      data: message,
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
 * Marque un message comme lu
 */
export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const messageId = extractId(id);

    if (!messageId) {
      return res.status(400).json({
        success: false,
        message: 'ID de message invalide',
      });
    }

    const message = await messagesService.markAsRead(messageId);

    res.json({
      success: true,
      message: 'Message marqué comme lu',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Archive un message
 */
export const archiveMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const messageId = extractId(id);

    if (!messageId) {
      return res.status(400).json({
        success: false,
        message: 'ID de message invalide',
      });
    }

    const message = await messagesService.archiveMessage(messageId);

    res.json({
      success: true,
      message: 'Message archivé',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprime un message
 */
export const deleteMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const messageId = extractId(id);

    if (!messageId) {
      return res.status(400).json({
        success: false,
        message: 'ID de message invalide',
      });
    }

    await messagesService.deleteMessage(messageId);

    res.json({
      success: true,
      message: 'Message supprimé',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les statistiques des messages
 */
export const getMessagesStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await messagesService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};