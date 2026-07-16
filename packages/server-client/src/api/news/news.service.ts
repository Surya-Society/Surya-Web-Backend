// packages/server-client/src/api/news/news.service.ts
import { prisma } from '../../../lib/prisma.js';

export class NewsService {
  /**
   * Récupère les actualités publiques
   * Seulement les actualités publiées, triées par date décroissante
   */
  async getPublicNews(limit: number = 6) {
    const news = await prisma.news.findMany({
      where: {
        publishedAt: {
          lte: new Date(),
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        content: true,
        image: true,
        videoUrl: true,
        type: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    return news;
  }

  /**
   * Récupère une actualité par son ID (pour les détails)
   */
  async getNewsById(id: string) {
    return prisma.news.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        content: true,
        image: true,
        videoUrl: true,
        type: true,
        publishedAt: true,
        createdAt: true,
      },
    });
  }

  /**
   * Récupère les dernières actualités (pour le widget)
   */
  async getLatestNews(limit: number = 3) {
    return prisma.news.findMany({
      where: {
        publishedAt: {
          lte: new Date(),
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        content: true,
        image: true,
        type: true,
        publishedAt: true,
      },
    });
  }

  /**
   * Récupère les actualités par type
   */
  async getNewsByType(type: string, limit: number = 6) {
    return prisma.news.findMany({
      where: {
        type: type.toUpperCase() as any,
        publishedAt: {
          lte: new Date(),
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        content: true,
        image: true,
        videoUrl: true,
        type: true,
        publishedAt: true,
        createdAt: true,
      },
    });
  }
}

export default new NewsService();