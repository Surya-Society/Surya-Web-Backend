// packages/server-client/src/api/gallery/gallery.controller.ts
import { Request, Response, NextFunction } from 'express';
import galleryService from './gallery.service.js';

// ✅ Helper pour extraire le paramètre de manière type-safe
const getParam = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

/**
 * Récupère les éléments de la galerie par section
 * GET /api/gallery/section/:section
 */
export const getItemsBySection = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { section } = req.params;
    const sectionStr = getParam(section);

    // Valider que la section est valide
    const validSections = [
      'HOMEPAGE_CAROUSEL',
      'ABOUT_TEAM',
      'ABOUT_VIDEO',
      'PRICING_IMAGES',
      'EVENTS_VIDEOS',
      'CONTACT_MAP',
    ];

    if (!validSections.includes(sectionStr)) {
      return res.status(400).json({
        success: false,
        message: 'Section invalide',
      });
    }

    const items = await galleryService.getItemsBySection(sectionStr as any);

    res.json({
      success: true,
      data: items,
      count: items.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les éléments de la galerie avec filtres
 * GET /api/gallery
 */
export const getItems = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { section, type, limit, offset } = req.query;

    const result = await galleryService.getItems({
      section: section as any,
      type: type as any,
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined,
    });

    res.json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère un élément de galerie par ID
 * GET /api/gallery/:id
 */
export const getItemById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const idStr = getParam(id);
    const item = await galleryService.getItemById(idStr);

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

// ─── ROUTES SPÉCIFIQUES POUR CHAQUE SECTION ──────────────────────────

/**
 * Récupère les images du carrousel de la page d'accueil
 * GET /api/gallery/homepage-carousel
 */
export const getHomepageCarousel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await galleryService.getHomepageCarousel();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les photos de l'équipe (page À Propos)
 * GET /api/gallery/about-team
 */
export const getAboutTeam = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await galleryService.getAboutTeamImages();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère la vidéo de la page À Propos
 * GET /api/gallery/about-video
 */
export const getAboutVideo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await galleryService.getAboutVideo();
    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les images de la page Tarifs
 * GET /api/gallery/pricing-images
 */
export const getPricingImages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await galleryService.getPricingImages();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère les vidéos de la page Événements
 * GET /api/gallery/events-videos
 */
export const getEventsVideos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await galleryService.getEventsVideos();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupère l'image de la carte (page Contact)
 * GET /api/gallery/contact-map
 */
export const getContactMap = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await galleryService.getContactMap();
    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};