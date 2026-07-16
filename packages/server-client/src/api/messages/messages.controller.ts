// packages/server-client/src/api/messages/messages.controller.ts
import { Request, Response, NextFunction } from 'express';
import messagesService from './messages.service.js';

// ─── HELPERS ────────────────────────────────────────────────────────────

/**
 * Extrait un ID d'un paramètre qui peut être string | string[]
 */
const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Extrait un paramètre de requête (peut être string | string[] | ParsedQs | undefined)
 */
const extractQueryParam = (param: unknown): string | undefined => {
  if (!param) return undefined;
  if (typeof param === 'string') return param;
  if (Array.isArray(param)) {
    const first = param[0];
    return typeof first === 'string' ? first : undefined;
  }
  // Si c'est un objet ParsedQs, on essaie de le convertir en string
  if (typeof param === 'object' && param !== null) {
    // Essayer d'obtenir une valeur string
    const value = (param as any).toString?.();
    if (typeof value === 'string') return value;
  }
  return undefined;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

/**
 * Récupère tous les messages (publics - pour l'historique)
 */
export const getMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Filtrer par email si fourni (pour l'historique utilisateur)
    const { email } = req.query;
    const emailParam = extractQueryParam(email);
    const messages = await messagesService.getMessagesByEmail(emailParam);
    
    res.json({
      success: true,
      data: messages,
      meta: {
        total: messages.length,
        limit: messages.length,
        offset: 0,
        hasMore: false,
      },
    });
  } catch (error) {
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
 * Crée un nouveau message (contact)
 */
export const createMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, subject, message, phone, institution } = req.body;
    
    const newMessage = await messagesService.createMessage({
      name,
      email,
      subject,
      message,
      phone,
      institution,
    });
    
    res.status(201).json({
      success: true,
      message: 'Votre message a été envoyé avec succès',
      data: newMessage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Met à jour un message (répondre)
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
    
    const { reply, status } = req.body;
    
    const message = await messagesService.updateMessage(messageId, { reply, status });
    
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
    
    const message = await messagesService.deleteMessage(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé',
      });
    }
    
    res.json({
      success: true,
      message: 'Message supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les statistiques des messages
 */
export const getMessageStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await messagesService.getMessageStats();
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};