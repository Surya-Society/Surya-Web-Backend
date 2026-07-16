// packages/server-admin/src/api/news/news.service.ts
import { prisma } from '../../lib/prisma.js';
import { NewsType } from '../../../../../generated/prisma/index.js';

export interface CreateNewsInput {
  title: string;
  content: string;
  image?: string;
  videoUrl?: string;
  type: NewsType;
  publishedAt?: Date;
  userId?: string;
}

export interface UpdateNewsInput {
  title?: string;
  content?: string;
  image?: string;
  videoUrl?: string;
  type?: NewsType;
  publishedAt?: Date;
  updatedBy?: string;
}

export class NewsService {
  async getNews(options: {
    type?: string;
    limit?: number;
    offset?: number;
  }) {
    const { type, limit = 20, offset = 0 } = options;

    const where: any = {};
    if (type) where.type = type.toUpperCase();

    const [news, total] = await Promise.all([
      prisma.news.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { publishedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.news.count({ where }),
    ]);

    return {
      data: news,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  async getNewsById(id: string) {
    return prisma.news.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async createNews(data: CreateNewsInput) {
    return prisma.news.create({
      data: {
        title: data.title,
        content: data.content,
        image: data.image,
        videoUrl: data.videoUrl,
        type: data.type,
        publishedAt: data.publishedAt || new Date(),
        userId: data.userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async updateNews(id: string, data: UpdateNewsInput) {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) return null;

    return prisma.news.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
        image: data.image,
        videoUrl: data.videoUrl,
        type: data.type,
        publishedAt: data.publishedAt,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async deleteNews(id: string) {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) return null;

    return prisma.news.delete({
      where: { id },
    });
  }

  async getPublicNews(limit: number = 6) {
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
        videoUrl: true,
        type: true,
        publishedAt: true,
        createdAt: true,
      },
    });
  }
}

export default new NewsService();