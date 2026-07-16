// packages/server-client/src/api/events/events.service.ts
import { prisma } from '../../../lib/prisma.js';
import { toFrontendEvent } from '../../../../../shared/mappers/event.mapper';

export class EventsService {
  async getPublicEvents(options: {
    status?: string;
    category?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const { status, category, limit = 20, offset = 0 } = options;

    const where: any = {};
    if (status) where.status = status.toUpperCase();
    if (category) where.category = category.toUpperCase();

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { date: 'asc' },
        take: limit,
        skip: offset,
      }),
      prisma.event.count({ where }),
    ]);

    return {
      data: events.map(toFrontendEvent),
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  async getPublicEventById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
    });
    return event ? toFrontendEvent(event) : null;
  }

  async getFeaturedEvents() {
    const events = await prisma.event.findMany({
      where: { featured: true },
      orderBy: { date: 'asc' },
      take: 6,
    });
    return events.map(toFrontendEvent);
  }

  async getUpcomingEvents(limit: number = 6) {
    const today = new Date().toISOString().split('T')[0];
    const events = await prisma.event.findMany({
      where: {
        status: 'UPCOMING',
        date: { gte: today },
      },
      orderBy: { date: 'asc' },
      take: limit,
    });
    return events.map(toFrontendEvent);
  }
}

export default new EventsService();