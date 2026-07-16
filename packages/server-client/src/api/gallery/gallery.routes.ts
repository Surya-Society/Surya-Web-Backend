// packages/server-client/src/api/gallery/gallery.routes.ts
import { Router } from 'express';
import {
  getItems,
  getItemById,
  getItemsBySection,
  getHomepageCarousel,
  getAboutTeam,
  getAboutVideo,
  getPricingImages,
  getEventsVideos,
  getContactMap,
} from './gallery.controller.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────

// Routes principales
router.get('/', limiter, getItems);
router.get('/section/:section', limiter, getItemsBySection);
router.get('/:id', limiter, getItemById);

// Routes spécifiques par section
router.get('/homepage-carousel', limiter, getHomepageCarousel);
router.get('/about-team', limiter, getAboutTeam);
router.get('/about-video', limiter, getAboutVideo);
router.get('/pricing-images', limiter, getPricingImages);
router.get('/events-videos', limiter, getEventsVideos);
router.get('/contact-map', limiter, getContactMap);

export default router;