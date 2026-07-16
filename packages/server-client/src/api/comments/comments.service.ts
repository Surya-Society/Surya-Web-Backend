// packages/server-client/src/api/comments/comments.service.ts
import { prisma } from '../../../lib/prisma';
import { CommentStatus } from '../../../../../generated/prisma/index.js';

export interface CreateCommentInput {
  author: string;
  email: string;
  content: string;
  rating?: number;
  eventId?: string;
}

export interface GetCommentsOptions {
  eventId?: string;
  limit?: number;
  offset?: number;
  status?: CommentStatus;
}

export class CommentsService {
  /**
   * Récupère les commentaires approuvés (publics)
   */
  async getPublicComments(options: GetCommentsOptions = {}) {
    const { eventId, limit = 20, offset = 0 } = options;

    const where: any = {
      status: CommentStatus.APPROVED,
    };

    if (eventId) {
      where.eventId = eventId;
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          author: true,
          content: true,
          rating: true,
          createdAt: true,
          eventId: true,
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return {
      data: comments,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère tous les commentaires (admin)
   */
  async getAllComments(options: GetCommentsOptions = {}) {
    const { status, limit = 50, offset = 0 } = options;

    const where: any = {};
    if (status) {
      where.status = status;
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
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return {
      data: comments,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Crée un nouveau commentaire (en attente de modération)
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

    // Créer le commentaire avec statut PENDING
    const comment = await prisma.comment.create({
      data: {
        author: data.author,
        email: data.email,
        content: data.content,
        rating: data.rating || null,
        eventId: data.eventId || null,
        status: CommentStatus.PENDING,
      },
      select: {
        id: true,
        author: true,
        content: true,
        rating: true,
        status: true,
        createdAt: true,
        eventId: true,
      },
    });

    return comment;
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
      },
    });
  }

  /**
   * Approuve un commentaire (admin)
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
   * Rejette un commentaire (admin)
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
   * Supprime un commentaire (admin)
   */
  async deleteComment(id: string) {
    return prisma.comment.delete({
      where: { id },
    });
  }

  /**
   * Récupère les statistiques des commentaires (admin)
   */
  async getStats() {
    const [total, pending, approved, rejected] = await Promise.all([
      prisma.comment.count(),
      prisma.comment.count({ where: { status: CommentStatus.PENDING } }),
      prisma.comment.count({ where: { status: CommentStatus.APPROVED } }),
      prisma.comment.count({ where: { status: CommentStatus.REJECTED } }),
    ]);

    // Note moyenne
    const avgRatingResult = await prisma.comment.aggregate({
      where: { status: CommentStatus.APPROVED },
      _avg: { rating: true },
    });

    return {
      total,
      pending,
      approved,
      rejected,
      averageRating: avgRatingResult._avg.rating || 0,
    };
  }
}

export default new CommentsService();