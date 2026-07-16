// packages/server-admin/src/api/events/events.service.ts
import { prisma } from '../../lib/prisma.js';
import { Category, EventStatus } from '../../../../../generated/prisma/index.js';

export interface CreateEventInput {
  title: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  image?: string;
  category: Category;
  status: EventStatus;
  participants?: number;
  featured?: boolean;
  videoUrl?: string;
  highlights?: string[];
  agenda?: { time: string; title: string; speaker: string }[];
  sponsors?: { name: string; logo: string }[];
  userId?: string;
}

export interface UpdateEventInput extends Partial<CreateEventInput> {}

export interface GetEventsOptions {
  status?: EventStatus | 'all';
  category?: Category | 'all';
  featured?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export class EventsService {
  /**
   * Récupère tous les événements (admin)
   */
  async getAllEvents(options: GetEventsOptions = {}) {
    const { status, category, featured, search, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { date: 'desc' },
        take: limit,
        skip: offset,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          comments: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return {
      data: events,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un événement par son ID
   */
  async getEventById(id: string) {
    return prisma.event.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        comments: {
          where: { status: 'APPROVED' },
          select: {
            id: true,
            author: true,
            content: true,
            rating: true,
            createdAt: true,
          },
        },
      },
    });
  }

  /**
   * Vérifie si un événement existe déjà avec ce titre
   */
  async getEventByTitle(title: string) {
    return prisma.event.findFirst({
      where: {
        title: {
          equals: title,
          mode: 'insensitive',
        },
      },
    });
  }

  /**
   * Nettoie les données JSON pour Prisma (évite les problèmes de null)
   */
  private cleanJsonData<T>(data: T | null | undefined): T | [] | undefined {
    if (data === null || data === undefined) {
      return undefined;
    }
    return data;
  }

  /**
   * Crée un événement
   */
  async createEvent(data: CreateEventInput) {
    // Vérification : événement avec le même titre ?
    const existingEvent = await this.getEventByTitle(data.title);
    if (existingEvent) {
      throw new Error(`Un événement "${data.title}" existe déjà`);
    }

    // Nettoyer les données pour Prisma
    const cleanData = {
      title: data.title,
      description: data.description,
      date: data.date,
      time: data.time,
      location: data.location,
      image: data.image,
      category: data.category,
      status: data.status,
      participants: data.participants || 0,
      featured: data.featured || false,
      videoUrl: data.videoUrl,
      highlights: data.highlights && data.highlights.length > 0 ? data.highlights : [],
      agenda: data.agenda && data.agenda.length > 0 ? data.agenda : [],
      sponsors: data.sponsors && data.sponsors.length > 0 ? data.sponsors : [],
      userId: data.userId,
    };

    return prisma.event.create({
      data: cleanData,
      include: {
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
   * Met à jour un événement
   */
  async updateEvent(id: string, data: UpdateEventInput) {
    // Si le titre est modifié, vérifier qu'il n'existe pas déjà
    if (data.title) {
      const existingEvent = await this.getEventByTitle(data.title);
      if (existingEvent && existingEvent.id !== id) {
        throw new Error(`Un événement "${data.title}" existe déjà`);
      }
    }

    // Construire l'objet de mise à jour avec nettoyage
    const updateData: any = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.date !== undefined) updateData.date = data.date;
    if (data.time !== undefined) updateData.time = data.time;
    if (data.location !== undefined) updateData.location = data.location;
    if (data.image !== undefined) updateData.image = data.image;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.participants !== undefined) updateData.participants = data.participants;
    if (data.featured !== undefined) updateData.featured = data.featured;
    if (data.videoUrl !== undefined) updateData.videoUrl = data.videoUrl;
    if (data.userId !== undefined) updateData.userId = data.userId;
    
    // Nettoyer les champs JSON pour éviter null
    if (data.highlights !== undefined) {
      updateData.highlights = data.highlights && data.highlights.length > 0 ? data.highlights : [];
    }
    if (data.agenda !== undefined) {
      updateData.agenda = data.agenda && data.agenda.length > 0 ? data.agenda : [];
    }
    if (data.sponsors !== undefined) {
      updateData.sponsors = data.sponsors && data.sponsors.length > 0 ? data.sponsors : [];
    }

    updateData.updatedAt = new Date();

    return prisma.event.update({
      where: { id },
      data: updateData,
      include: {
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
   * Supprime un événement
   */
  async deleteEvent(id: string) {
    return prisma.event.delete({
      where: { id },
    });
  }

  /**
   * Supprime plusieurs événements (bulk)
   */
  async deleteManyEvents(ids: string[]) {
    return prisma.event.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  /**
   * Duplique un événement
   */
  async duplicateEvent(id: string) {
    const event = await this.getEventById(id);
    if (!event) {
      throw new Error('Événement non trouvé');
    }

    const { id: _, createdAt, updatedAt, comments, user, ...data } = event;

    // Vérifier si une copie existe déjà
    const copyTitle = `${data.title} (copie)`;
    const existingCopy = await this.getEventByTitle(copyTitle);
    const finalTitle = existingCopy ? `${copyTitle} ${Date.now()}` : copyTitle;

    // Nettoyer les données pour la duplication
    const cleanData = {
      ...data,
      title: finalTitle,
      highlights: data.highlights && Array.isArray(data.highlights) ? data.highlights : [],
      agenda: data.agenda && Array.isArray(data.agenda) ? data.agenda : [],
      sponsors: data.sponsors && Array.isArray(data.sponsors) ? data.sponsors : [],
    };

    return prisma.event.create({
      data: cleanData,
      include: {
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
   * Récupère les statistiques des événements
   */
  async getStats() {
    const [total, upcoming, ongoing, past, featured] = await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { status: EventStatus.UPCOMING } }),
      prisma.event.count({ where: { status: EventStatus.ONGOING } }),
      prisma.event.count({ where: { status: EventStatus.PAST } }),
      prisma.event.count({ where: { featured: true } }),
    ]);

    // Statistiques par catégorie
    const byCategory = await prisma.event.groupBy({
      by: ['category'],
      _count: true,
    });

    return {
      total,
      upcoming,
      ongoing,
      past,
      featured,
      byCategory: byCategory.map(c => ({
        category: c.category,
        count: c._count,
      })),
    };
  }
}

export default new EventsService();