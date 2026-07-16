import { Router } from 'express';
import { getContactSettings } from './contact.controller.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// Route publique pour récupérer les paramètres de contact
router.get('/', limiter, getContactSettings);

export default router;