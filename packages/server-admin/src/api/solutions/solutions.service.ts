// packages/server-admin/src/api/solutions/solutions.service.ts
import { prisma } from '../../lib/prisma.js';
import { SolutionType, SolutionStatus } from '../../../../../generated/prisma/index.js';

export interface CreateSolutionInput {
  name: string;
  tagline: string;
  description: string;
  logo: string;
  demoVideo?: string;
  type: SolutionType;
  status: SolutionStatus;
  availabilityDate?: string;
  features: string[];
  screenshots: string[];
  gradientFrom: string;
  gradientTo: string;
  iconGradientFrom: string;
  iconGradientTo: string;
  badge: string;
  isFeatured: boolean;
  order: number;
  createdBy?: string;
}

export interface UpdateSolutionInput {
  name?: string;
  tagline?: string;
  description?: string;
  logo?: string;
  demoVideo?: string;
  type?: SolutionType;
  status?: SolutionStatus;
  availabilityDate?: string;
  features?: string[];
  screenshots?: string[];
  gradientFrom?: string;
  gradientTo?: string;
  iconGradientFrom?: string;
  iconGradientTo?: string;
  badge?: string;
  isFeatured?: boolean;
  order?: number;
  updatedBy?: string;
}

export class SolutionsService {
  /**
   * Récupère toutes les solutions (admin)
   */
  async getSolutions(options: {
    status?: string;
    type?: string;
    limit?: number;
    offset?: number;
  }) {
    const { status, type, limit = 50, offset = 0 } = options;

    const where: any = {};
    if (status) where.status = status.toUpperCase();
    if (type) where.type = type.toUpperCase();

    const [solutions, total] = await Promise.all([
      prisma.solution.findMany({
        where,
        orderBy: { order: 'asc' },
        take: limit,
        skip: offset,
      }),
      prisma.solution.count({ where }),
    ]);

    return {
      data: solutions,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère une solution par son ID
   */
  async getSolutionById(id: string) {
    return prisma.solution.findUnique({
      where: { id },
    });
  }

  /**
   * Récupère les solutions publiques (pour le site web)
   */
  async getPublicSolutions() {
    return prisma.solution.findMany({
      where: {
        status: {
          not: 'DEPRECATED',
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  /**
   * Crée une nouvelle solution
   */
  async createSolution(data: CreateSolutionInput) {
    // Vérifier si le nom existe déjà
    const existing = await prisma.solution.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new Error('Une solution avec ce nom existe déjà');
    }

    // Trouver le prochain order
    const lastSolution = await prisma.solution.findFirst({
      orderBy: { order: 'desc' },
    });
    const order = data.order !== undefined ? data.order : (lastSolution?.order || 0) + 1;

    return prisma.solution.create({
      data: {
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        logo: data.logo,
        demoVideo: data.demoVideo,
        type: data.type,
        status: data.status,
        availabilityDate: data.availabilityDate ? new Date(data.availabilityDate) : undefined,
        features: data.features,
        screenshots: data.screenshots,
        gradientFrom: data.gradientFrom,
        gradientTo: data.gradientTo,
        iconGradientFrom: data.iconGradientFrom,
        iconGradientTo: data.iconGradientTo,
        badge: data.badge,
        isFeatured: data.isFeatured,
        order,
        createdBy: data.createdBy,
        updatedBy: data.createdBy,
      },
    });
  }

  /**
   * Met à jour une solution
   */
  async updateSolution(id: string, data: UpdateSolutionInput) {
    const existing = await prisma.solution.findUnique({ where: { id } });
    if (!existing) return null;

    // Vérifier si le nom est déjà pris par une autre solution
    if (data.name) {
      const duplicate = await prisma.solution.findFirst({
        where: {
          name: data.name,
          id: { not: id },
        },
      });
      if (duplicate) {
        throw new Error('Une solution avec ce nom existe déjà');
      }
    }

    return prisma.solution.update({
      where: { id },
      data: {
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        logo: data.logo,
        demoVideo: data.demoVideo,
        type: data.type,
        status: data.status,
        availabilityDate: data.availabilityDate ? new Date(data.availabilityDate) : undefined,
        features: data.features,
        screenshots: data.screenshots,
        gradientFrom: data.gradientFrom,
        gradientTo: data.gradientTo,
        iconGradientFrom: data.iconGradientFrom,
        iconGradientTo: data.iconGradientTo,
        badge: data.badge,
        isFeatured: data.isFeatured,
        order: data.order,
        updatedBy: data.updatedBy,
      },
    });
  }

  /**
   * Supprime une solution
   */
  async deleteSolution(id: string) {
    const existing = await prisma.solution.findUnique({ where: { id } });
    if (!existing) return null;

    return prisma.solution.delete({
      where: { id },
    });
  }

  /**
   * Réorganise l'ordre des solutions
   */
  async reorderSolutions(ids: string[]) {
    await prisma.$transaction(
      ids.map((id, index) =>
        prisma.solution.update({
          where: { id },
          data: { order: index },
        })
      )
    );
  }
}

export default new SolutionsService();