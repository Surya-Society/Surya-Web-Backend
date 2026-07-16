// packages/server-admin/src/api/stats/stats.service.ts
import { prisma } from '../../lib/prisma.js';

export class StatsService {
  /**
   * Récupère toutes les statistiques du dashboard
   */
  async getDashboardStats() {
    const [
      totalEvents,
      upcomingEvents,
      totalComments,
      pendingComments,
      totalUsers,
      totalPricing,
    ] = await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { status: 'UPCOMING' } }),
      prisma.comment.count(),
      prisma.comment.count({ where: { status: 'PENDING' } }),
      prisma.user.count(),
      prisma.pricingPlan.count(),
    ]);

    // Événements par mois (derniers 12 mois)
    const eventsByMonth = await prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM events
      WHERE created_at >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month ASC
    `;

    // Commentaires par jour (derniers 30 jours)
    const commentsByDay = await prisma.$queryRaw`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM comments
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    // Top 5 événements les plus populaires (par participants)
    const topEvents = await prisma.event.findMany({
      orderBy: { participants: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        participants: true,
        status: true,
      },
    });

    return {
      overview: {
        totalEvents,
        upcomingEvents,
        totalComments,
        pendingComments,
        totalUsers,
        totalPricing,
      },
      charts: {
        eventsByMonth,
        commentsByDay,
      },
      topEvents,
    };
  }

  /**
   * Récupère les statistiques de l'activité récente
   */
  async getRecentActivity(limit: number = 10) {
    // Récupérer les derniers événements
    const recentEvents = await prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        userId: true,
      },
    });

    // Récupérer les derniers commentaires
    const recentComments = await prisma.comment.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        author: true,
        content: true,
        status: true,
        createdAt: true,
      },
    });

    // Combiner et trier par date
    const activities = [
      ...recentEvents.map(e => ({
        id: e.id,
        type: 'event' as const,
        action: 'created' as const,
        title: e.title,
        timestamp: e.createdAt,
        status: e.status,
      })),
      ...recentComments.map(c => ({
        id: c.id,
        type: 'comment' as const,
        action: c.status === 'PENDING' ? 'created' : 'moderated' as const,
        title: `Commentaire de ${c.author}`,
        timestamp: c.createdAt,
        status: c.status,
      })),
    ];

    activities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return activities.slice(0, limit);
  }

  /**
   * Récupère les statistiques des événements
   */
  async getEventsStats() {
    const [total, upcoming, ongoing, past, featured] = await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { status: 'UPCOMING' } }),
      prisma.event.count({ where: { status: 'ONGOING' } }),
      prisma.event.count({ where: { status: 'PAST' } }),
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

  /**
   * Récupère les statistiques de l'équipe
   */
  async getTeamStats() {
    const [total, active, inactive] = await Promise.all([
      prisma.teamMember.count(),
      prisma.teamMember.count({ where: { status: 'ACTIVE' } }),
      prisma.teamMember.count({ where: { status: 'INACTIVE' } }),
    ]);

    return {
      total,
      active,
      inactive,
    };
  }

  /**
   * Récupère les statistiques des utilisateurs par rôle
   */
  async getUserRoleStats() {
    const byRole = await prisma.user.groupBy({
      by: ['role'],
      _count: true,
    });

    return byRole.map(r => ({
      role: r.role,
      count: r._count,
    }));
  }

  /**
   * Récupère les statistiques globales (simplifiées pour le header)
   */
  async getQuickStats() {
    const [events, comments, users, pendingComments] = await Promise.all([
      prisma.event.count(),
      prisma.comment.count(),
      prisma.user.count(),
      prisma.comment.count({ where: { status: 'PENDING' } }),
    ]);

    return {
      events,
      comments,
      users,
      pendingComments,
    };
  }
}

export default new StatsService();