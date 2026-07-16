// packages/server-admin/src/api/team/team.service.ts
import { prisma } from '../../lib/prisma.js';
import { TeamStatus } from '../../../../../generated/prisma/index.js';

export interface CreateTeamMemberInput {
  name: string;
  role: string;
  bio: string;
  image: string;
  social?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  status?: 'active' | 'inactive';
  order?: number;
}

export interface UpdateTeamMemberInput extends Partial<CreateTeamMemberInput> {}

export interface GetTeamMembersOptions {
  status?: 'active' | 'inactive' | 'all';
  search?: string;
  limit?: number;
  offset?: number;
}

export class TeamService {
  /**
   * Récupère tous les membres de l'équipe (admin)
   */
  async getAllMembers(options: GetTeamMembersOptions = {}) {
    const { status, search, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status === 'active' ? TeamStatus.ACTIVE : TeamStatus.INACTIVE;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { role: { contains: search, mode: 'insensitive' } },
        { bio: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [members, total] = await Promise.all([
      prisma.teamMember.findMany({
        where,
        orderBy: { order: 'asc' },
        take: limit,
        skip: offset,
      }),
      prisma.teamMember.count({ where }),
    ]);

    return {
      data: members,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère les membres actifs (public)
   */
  async getActiveMembers() {
    return prisma.teamMember.findMany({
      where: {
        status: TeamStatus.ACTIVE,
      },
      orderBy: { order: 'asc' },
    });
  }

  /**
   * Récupère un membre par son ID
   */
  async getMemberById(id: string) {
    return prisma.teamMember.findUnique({
      where: { id },
    });
  }

  /**
   * Vérifie si un membre existe déjà avec ce nom
   */
  async getMemberByName(name: string) {
    return prisma.teamMember.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
    });
  }

  /**
   * Crée un membre de l'équipe
   */
  async createMember(data: CreateTeamMemberInput) {
    // Vérification : membre avec le même nom ?
    const existingMember = await this.getMemberByName(data.name);
    if (existingMember) {
      throw new Error(`Un membre "${data.name}" existe déjà`);
    }

    // Calculer l'ordre maximum
    const maxOrder = await prisma.teamMember.aggregate({
      _max: { order: true },
    });

    const order = data.order ?? (maxOrder._max.order ?? 0) + 1;

    return prisma.teamMember.create({
      data: {
        name: data.name,
        role: data.role,
        bio: data.bio,
        image: data.image,
        social: data.social || {},
        status: data.status === 'inactive' ? TeamStatus.INACTIVE : TeamStatus.ACTIVE,
        order,
      },
    });
  }

  /**
   * Met à jour un membre de l'équipe
   */
  async updateMember(id: string, data: UpdateTeamMemberInput) {
    // Si le nom est modifié, vérifier qu'il n'existe pas déjà
    if (data.name) {
      const existingMember = await this.getMemberByName(data.name);
      if (existingMember && existingMember.id !== id) {
        throw new Error(`Un membre "${data.name}" existe déjà`);
      }
    }

    return prisma.teamMember.update({
      where: { id },
      data: {
        name: data.name,
        role: data.role,
        bio: data.bio,
        image: data.image,
        social: data.social,
        status: data.status === 'inactive' ? TeamStatus.INACTIVE : TeamStatus.ACTIVE,
        order: data.order,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Supprime un membre de l'équipe
   */
  async deleteMember(id: string) {
    return prisma.teamMember.delete({
      where: { id },
    });
  }

  /**
   * Supprime plusieurs membres (bulk)
   */
  async deleteManyMembers(ids: string[]) {
    return prisma.teamMember.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  /**
   * Met à jour l'ordre des membres
   */
  async reorderMembers(ids: string[]) {
    const updates = ids.map((id, index) =>
      prisma.teamMember.update({
        where: { id },
        data: { order: index + 1 },
      })
    );
    return Promise.all(updates);
  }

  /**
   * Active un membre
   */
  async activateMember(id: string) {
    return prisma.teamMember.update({
      where: { id },
      data: {
        status: TeamStatus.ACTIVE,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Désactive un membre
   */
  async deactivateMember(id: string) {
    return prisma.teamMember.update({
      where: { id },
      data: {
        status: TeamStatus.INACTIVE,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Récupère les statistiques de l'équipe
   */
  async getStats() {
    const [total, active, inactive] = await Promise.all([
      prisma.teamMember.count(),
      prisma.teamMember.count({ where: { status: TeamStatus.ACTIVE } }),
      prisma.teamMember.count({ where: { status: TeamStatus.INACTIVE } }),
    ]);

    // Récupérer les rôles uniques
    const roles = await prisma.teamMember.groupBy({
      by: ['role'],
      _count: true,
      where: { status: TeamStatus.ACTIVE },
    });

    return {
      total,
      active,
      inactive,
      roles: roles.map(r => ({
        role: r.role,
        count: r._count,
      })),
    };
  }
}

export default new TeamService();