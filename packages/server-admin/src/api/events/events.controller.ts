import { Request, Response, NextFunction } from 'express';
import eventsService from './events.service.js';
import {
  CreateEventSchema,
  UpdateEventSchema,
  GetEventsQuerySchema,
  BulkActionSchema,
} from './events.validator.js';
import { ZodError, ZodIssue } from 'zod';
import { Category, EventStatus } from '../../../../../generated/prisma';

// ─── HELPERS ────────────────────────────────────────────────────────────

/**
 * Extrait un ID d'un paramètre qui peut être string | string[]
 */
const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Nettoie les données pour les convertir en types Prisma
 */
const normalizeStatus = (status: string | undefined): EventStatus | 'all' | undefined => {
  if (!status || status === 'all') return status as 'all' | undefined;
  return status.toUpperCase() as EventStatus;
};

const normalizeCategory = (category: string | undefined): Category | 'all' | undefined => {
  if (!category || category === 'all') return category as 'all' | undefined;
  return category.toUpperCase() as Category;
};

/**
 * Nettoie les données d'entrée pour éviter les problèmes de type
 */
const cleanData = (data: any): any => {
  const cleaned = { ...data };
  
  // Remplacer null par undefined pour l'image
  if (cleaned.image === null) {
    cleaned.image = undefined;
  }
  
  // Remplacer null par undefined pour videoUrl
  if (cleaned.videoUrl === null) {
    cleaned.videoUrl = undefined;
  }
  
  // Convertir participants en number
  if (cleaned.participants !== undefined && cleaned.participants !== null) {
    cleaned.participants = Number(cleaned.participants);
  }
  
  // Convertir featured en boolean
  if (cleaned.featured !== undefined) {
    cleaned.featured = cleaned.featured === true || cleaned.featured === 'true';
  }
  
  // ✅ Nettoyer les sponsors : s'assurer que c'est un tableau valide
  if (cleaned.sponsors !== undefined) {
    if (Array.isArray(cleaned.sponsors)) {
      // Filtrer les sponsors vides et garder uniquement ceux avec un nom
      cleaned.sponsors = cleaned.sponsors
        .filter((s: any) => s && typeof s === 'object' && s.name && s.name.trim() !== '')
        .map((s: any) => ({
          name: s.name.trim(),
          logo: s.logo || null,
        }));
    } else {
      // Si ce n'est pas un tableau, le transformer en tableau vide
      cleaned.sponsors = [];
    }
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

/**
 * Nettoie un événement pour l'envoi à Prisma
 */
const cleanEventForPrisma = (data: any): any => {
  const cleaned = { ...data };
  
  // S'assurer que image n'est pas null
  if (cleaned.image === null || cleaned.image === undefined) {
    cleaned.image = undefined;
  }
  
  // S'assurer que videoUrl n'est pas null
  if (cleaned.videoUrl === null || cleaned.videoUrl === undefined) {
    cleaned.videoUrl = undefined;
  }
  
  // S'assurer que les champs requis ont des valeurs par défaut
  cleaned.participants = cleaned.participants || 0;
  cleaned.featured = cleaned.featured || false;
  cleaned.highlights = cleaned.highlights || [];
  cleaned.agenda = cleaned.agenda || [];
  cleaned.sponsors = cleaned.sponsors || []; // ✅ S'assurer que sponsors est un tableau
  
  return cleaned;
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetEventsQuerySchema.parse(req.query);
    
    // Normaliser les valeurs pour correspondre aux enums Prisma
    const result = await eventsService.getAllEvents({
      status: normalizeStatus(query.status),
      category: normalizeCategory(query.category),
      featured: query.featured,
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
    
    const event = await eventsService.getEventById(eventId);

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

export const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Nettoyer les données avant validation
    const cleanedBody = cleanData(req.body);
    const validatedData = CreateEventSchema.parse(cleanedBody);
    
    // Nettoyer les données pour Prisma
    const eventData = cleanEventForPrisma({
      ...validatedData,
      category: validatedData.category.toUpperCase() as Category,
      status: validatedData.status.toUpperCase() as EventStatus,
      sponsors: validatedData.sponsors || [], // ✅ S'assurer que sponsors est un tableau
    });
    
    const event = await eventsService.createEvent(eventData);

    res.status(201).json({
      success: true,
      message: 'Événement créé avec succès',
      data: event,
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

export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const eventId = extractId(id);
    
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'événement invalide',
      });
    }
    
    // Nettoyer les données avant validation
    const cleanedBody = cleanData(req.body);
    const validatedData = UpdateEventSchema.parse(cleanedBody);
    
    // Convertir les valeurs pour Prisma (si présentes)
    const updateData: any = { ...validatedData };
    
    if (validatedData.category) {
      updateData.category = validatedData.category.toUpperCase() as Category;
    }
    if (validatedData.status) {
      updateData.status = validatedData.status.toUpperCase() as EventStatus;
    }
    
    // Nettoyer les champs qui pourraient être null
    if (validatedData.image === null || validatedData.image === undefined) {
      updateData.image = undefined;
    }
    if (validatedData.videoUrl === null || validatedData.videoUrl === undefined) {
      updateData.videoUrl = undefined;
    }
    
    // ✅ Nettoyer les sponsors
    if (validatedData.sponsors !== undefined) {
      updateData.sponsors = Array.isArray(validatedData.sponsors) 
        ? validatedData.sponsors.filter((s: any) => s && s.name && s.name.trim() !== '')
        : [];
    }
    
    const event = await eventsService.updateEvent(eventId, updateData);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Événement non trouvé',
      });
    }

    res.json({
      success: true,
      message: 'Événement mis à jour',
      data: event,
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

export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const eventId = extractId(id);
    
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'événement invalide',
      });
    }
    
    await eventsService.deleteEvent(eventId);

    res.json({
      success: true,
      message: 'Événement supprimé',
    });
  } catch (error) {
    next(error);
  }
};

export const duplicateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const eventId = extractId(id);
    
    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: 'ID d\'événement invalide',
      });
    }
    
    const event = await eventsService.duplicateEvent(eventId);

    res.status(201).json({
      success: true,
      message: 'Événement dupliqué',
      data: event,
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
      await eventsService.deleteManyEvents(ids);
      res.json({
        success: true,
        message: `${ids.length} événement(s) supprimé(s)`,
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

export const getEventsStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await eventsService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};