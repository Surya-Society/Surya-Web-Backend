// packages/server-client/src/api/events/events.controller.ts
import { Request, Response, NextFunction } from 'express';
import eventsService from './events.service.js';
import { GetEventsQuerySchema } from './events.validator.js';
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

/**
 * Récupère les événements publics
 */
export const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetEventsQuerySchema.parse(req.query);
    const result = await eventsService.getPublicEvents({
      status: query.status,
      category: query.category,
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
 * Récupère un événement par son ID
 */
export const getEventById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const eventId = extractId(id);
    
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'événement invalide',
      });
    }
    
    const event = await eventsService.getPublicEventById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement non trouvé',
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les événements à la une
 */
export const getFeaturedEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await eventsService.getFeaturedEvents();
    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les événements à venir
 */
export const getUpcomingEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit } = req.query;
    const limitNumber = limit ? parseInt(limit as string, 10) : undefined;
    const events = await eventsService.getUpcomingEvents(limitNumber);
    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};