// packages/server-admin/src/api/gallery/gallery.controller.ts
import { Request, Response, NextFunction } from 'express';
import galleryService from './gallery.service.js';
import { 
  CreateGalleryItemSchema,
  UpdateGalleryItemSchema,
  GetGalleryItemsSchema,
  ReorderGalleryItemsSchema,
} from './gallery.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ✅ Helper pour extraire le paramètre de manière type-safe
const getParam = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Récupère tous les éléments de la galerie
 */
export const getItems = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetGalleryItemsSchema.parse(req.query);
    
    const result = await galleryService.getItems({
      section: query.section,
      type: query.type,
      limit: query.limit,
      offset: query.offset,
      search: query.search,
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
 * Récupère un élément de galerie par ID
 */
export const getItemById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const itemId = getParam(id);
    const item = await galleryService.getItemById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Élément non trouvé',
      });
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les éléments par section
 */
export const getItemsBySection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { section } = req.params;
    const sectionStr = getParam(section);
    const items = await galleryService.getItemsBySection(sectionStr as any);

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Crée un nouvel élément de galerie
 */
export const createItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateGalleryItemSchema.parse(req.body);
    const user = (req as any).user;

    const item = await galleryService.createItem({
      ...validatedData,
      createdBy: user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Élément créé avec succès',
      data: item,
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
 * Met à jour un élément de galerie
 */
export const updateItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const itemId = getParam(id);
    const validatedData = UpdateGalleryItemSchema.parse(req.body);

    const existing = await galleryService.getItemById(itemId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Élément non trouvé',
      });
    }

    const item = await galleryService.updateItem(itemId, validatedData);

    res.json({
      success: true,
      message: 'Élément mis à jour avec succès',
      data: item,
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
 * Supprime un élément de galerie
 */
export const deleteItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const itemId = getParam(id);

    const existing = await galleryService.getItemById(itemId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Élément non trouvé',
      });
    }

    await galleryService.deleteItem(itemId);

    res.json({
      success: true,
      message: 'Élément supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réorganise les éléments d'une section
 */
export const reorderItems = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { section } = req.params;
    const sectionStr = getParam(section);
    const { itemIds } = ReorderGalleryItemsSchema.parse(req.body);

    await galleryService.reorderItems(sectionStr as any, itemIds);

    res.json({
      success: true,
      message: 'Ordre mis à jour avec succès',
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
 * Supprime tous les éléments d'une section
 */
export const deleteItemsBySection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { section } = req.params;
    const sectionStr = getParam(section);

    await galleryService.deleteItemsBySection(sectionStr as any);

    res.json({
      success: true,
      message: 'Tous les éléments de la section ont été supprimés',
    });
  } catch (error) {
    next(error);
  }
};