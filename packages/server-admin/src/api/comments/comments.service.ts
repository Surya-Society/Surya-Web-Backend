// packages/server-admin/src/api/comments/comments.service.ts
import { prisma } from '../../lib/prisma.js';
import { CommentStatus } from '../../../../../generated/prisma/index.js';

export interface CreateCommentInput {
  author: string;
  email: string;
  content: string;
  rating?: number;
  eventId?: string;
}

export interface UpdateCommentInput {
  content?: string;
  rating?: number;
  status?: CommentStatus;
}

export interface GetCommentsOptions {
  status?: CommentStatus | 'all';
  eventId?: string;
  limit?: number;
  offset?: number;
  search?: string;
}

export class CommentsService {
  /**
   * Récupère tous les commentaires (admin)
   */
  async getAllComments(options: GetCommentsOptions = {}) {
    const { status, eventId, limit = 50, offset = 0, search } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (eventId) {
      where.eventId = eventId;
    }

    if (search) {
      where.OR = [
        { author: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        include: {
          event: {
            select: {
              id: true,
              title: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return {
      data: comments,
      meta: {
        total: typeof total === 'bigint' ? Number(total) : total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un commentaire par son ID
   */
  async getCommentById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Crée un commentaire (admin)
   */
  async createComment(data: CreateCommentInput) {
    // Vérifier que l'événement existe si un eventId est fourni
    if (data.eventId) {
      const event = await prisma.event.findUnique({
        where: { id: data.eventId },
      });
      if (!event) {
        throw new Error('Événement non trouvé');
      }
    }

    return prisma.comment.create({
      data: {
        author: data.author,
        email: data.email,
        content: data.content,
        rating: data.rating || null,
        eventId: data.eventId || null,
        status: CommentStatus.PENDING,
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Met à jour un commentaire
   */
  async updateComment(id: string, data: UpdateCommentInput) {
    return prisma.comment.update({
      where: { id },
      data: {
        content: data.content,
        rating: data.rating,
        status: data.status,
        updatedAt: new Date(),
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Approuve un commentaire
   */
  async approveComment(id: string) {
    return prisma.comment.update({
      where: { id },
      data: {
        status: CommentStatus.APPROVED,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Rejette un commentaire
   */
  async rejectComment(id: string) {
    return prisma.comment.update({
      where: { id },
      data: {
        status: CommentStatus.REJECTED,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Supprime un commentaire
   */
  async deleteComment(id: string) {
    return prisma.comment.delete({
      where: { id },
    });
  }

  /**
   * Supprime plusieurs commentaires (bulk)
   */
  async deleteManyComments(ids: string[]) {
    return prisma.comment.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  /**
   * Récupère les statistiques des commentaires
   */
  async getStats() {
    const [total, pending, approved, rejected] = await Promise.all([
      prisma.comment.count(),
      prisma.comment.count({ where: { status: CommentStatus.PENDING } }),
      prisma.comment.count({ where: { status: CommentStatus.APPROVED } }),
      prisma.comment.count({ where: { status: CommentStatus.REJECTED } }),
    ]);

    const avgRatingResult = await prisma.comment.aggregate({
      where: { status: CommentStatus.APPROVED },
      _avg: { rating: true },
    });

    // Commentaires par jour (derniers 30 jours)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const commentsByDay = await prisma.$queryRaw`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM comments
      WHERE created_at >= ${thirtyDaysAgo}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    // ✅ Convertir les BigInt en Number pour la sérialisation JSON
    const formattedCommentsByDay = (commentsByDay as any[]).map((item: any) => ({
      date: item.date,
      count: typeof item.count === 'bigint' ? Number(item.count) : item.count,
    }));

    return {
      total: typeof total === 'bigint' ? Number(total) : total,
      pending: typeof pending === 'bigint' ? Number(pending) : pending,
      approved: typeof approved === 'bigint' ? Number(approved) : approved,
      rejected: typeof rejected === 'bigint' ? Number(rejected) : rejected,
      averageRating: typeof avgRatingResult._avg.rating === 'bigint' 
        ? Number(avgRatingResult._avg.rating) 
        : (avgRatingResult._avg.rating || 0),
      commentsByDay: formattedCommentsByDay,
    };
  }
}

export default new CommentsService();