// packages/server-admin/src/api/community/community.service.ts
import { prisma } from '../../lib/prisma.js';
import { CommunityStatus, CommunityRole } from '../../../../../generated/prisma/index.js';
import argon2 from 'argon2';

export interface CreateCommunityMemberInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateCommunityMemberInput {
  name?: string;
  email?: string;
  avatar?: string;
  status?: CommunityStatus;
  role?: CommunityRole;
}

export interface GetCommunityMembersOptions {
  status?: CommunityStatus | 'all';
  role?: CommunityRole | 'all';
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CommunityMemberResponse {
  id: string;
  name: string;
  email: string;
  role: CommunityRole;
  status: CommunityStatus;
  avatar: string | null;
  joinedAt: Date;
  lastLogin: Date | null;
  isOnline: boolean;
  commentsCount: number;
  eventsAttended: number;
}

export class CommunityService {
  /**
   * Récupère tous les membres de la communauté
   */
  async getMembers(options: GetCommunityMembersOptions = {}) {
    const { status, role, search, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (role && role !== 'all') {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [members, total] = await Promise.all([
      prisma.communityMember.findMany({
        where,
        include: {
          comments: {
            select: { id: true },
          },
          events: {
            select: { id: true },
          },
        },
        orderBy: { joinedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.communityMember.count({ where }),
    ]);

    const formattedMembers: CommunityMemberResponse[] = members.map((member) => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      status: member.status,
      avatar: member.avatar,
      joinedAt: member.joinedAt,
      lastLogin: member.lastLogin,
      isOnline: member.isOnline,
      commentsCount: member.comments.length,
      eventsAttended: member.events.length,
    }));

    return {
      data: formattedMembers,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un membre par son ID
   */
  async getMemberById(id: string): Promise<CommunityMemberResponse | null> {
    const member = await prisma.communityMember.findUnique({
      where: { id },
      include: {
        comments: {
          select: { id: true },
        },
        events: {
          select: { id: true },
        },
      },
    });

    if (!member) return null;

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      status: member.status,
      avatar: member.avatar,
      joinedAt: member.joinedAt,
      lastLogin: member.lastLogin,
      isOnline: member.isOnline,
      commentsCount: member.comments.length,
      eventsAttended: member.events.length,
    };
  }

  /**
   * Récupère un membre par son email
   */
  async getMemberByEmail(email: string) {
    return prisma.communityMember.findUnique({
      where: { email },
    });
  }

  /**
   * Crée un nouveau membre de la communauté
   */
  async createMember(data: CreateCommunityMemberInput) {
    const existing = await this.getMemberByEmail(data.email);
    if (existing) {
      throw new Error('Cet email est déjà utilisé');
    }

    const hashedPassword = await argon2.hash(data.password);

    return prisma.communityMember.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        status: CommunityStatus.PENDING,
        role: CommunityRole.MEMBER,
      },
    });
  }

  /**
   * Met à jour un membre
   */
  async updateMember(id: string, data: UpdateCommunityMemberInput) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        status: data.status,
        role: data.role,
      },
    });
  }

  /**
   * Bloque un membre
   */
  async blockMember(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        status: CommunityStatus.BLOCKED,
        isOnline: false,
      },
    });
  }

  /**
   * Active un membre
   */
  async activateMember(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        status: CommunityStatus.ACTIVE,
      },
    });
  }

  /**
   * Met un membre en attente
   */
  async pendingMember(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        status: CommunityStatus.PENDING,
      },
    });
  }

  /**
   * Supprime un membre
   */
  async deleteMember(id: string) {
    return prisma.communityMember.delete({
      where: { id },
    });
  }

  /**
   * Récupère les statistiques de la communauté
   */
  async getStats() {
    const [total, active, blocked, pending, online] = await Promise.all([
      prisma.communityMember.count(),
      prisma.communityMember.count({ where: { status: CommunityStatus.ACTIVE } }),
      prisma.communityMember.count({ where: { status: CommunityStatus.BLOCKED } }),
      prisma.communityMember.count({ where: { status: CommunityStatus.PENDING } }),
      prisma.communityMember.count({ where: { isOnline: true } }),
    ]);

    // Membres par rôle
    const byRole = await prisma.communityMember.groupBy({
      by: ['role'],
      _count: true,
    });

    return {
      total,
      active,
      blocked,
      pending,
      online,
      byRole: byRole.map(r => ({
        role: r.role,
        count: r._count,
      })),
    };
  }

  /**
   * Met à jour le statut en ligne d'un membre
   */
  async updateOnlineStatus(id: string, isOnline: boolean) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline,
        lastLogin: isOnline ? new Date() : undefined,
      },
    });
  }

  /**
   * Marque un membre comme en ligne (connexion)
   */
  async markOnline(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline: true,
        lastLogin: new Date(),
      },
    });
  }

  /**
   * Marque un membre comme hors ligne (déconnexion)
   */
  async markOffline(id: string) {
    return prisma.communityMember.update({
      where: { id },
      data: {
        isOnline: false,
      },
    });
  }
}

export default new CommunityService();