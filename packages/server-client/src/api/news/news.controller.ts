// packages/server-client/src/api/news/news.controller.ts
import { Request, Response, NextFunction } from 'express';
import newsService from './news.service';

/**
 * Récupère les actualités publiques
 * GET /api/news/public
 */
export const getPublicNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit } = req.query;
    const limitNumber = limit ? parseInt(limit as string, 10) : 6;
    
    const news = await newsService.getPublicNews(limitNumber);

    res.json({
      success: true,
      data: news,
    });
  } catch (error) {
    next(error);
  }
};