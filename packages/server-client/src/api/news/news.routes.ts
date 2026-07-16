// packages/server-client/src/api/news/news.routes.ts
import { Router } from 'express';
import { getPublicNews } from './news.controller.js';

const router = Router();

// Route publique pour récupérer les actualités
router.get('/public', getPublicNews);

export default router;