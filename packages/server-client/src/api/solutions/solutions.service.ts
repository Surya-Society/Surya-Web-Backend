// packages/server-client/src/api/solutions/solutions.service.ts
import { prisma } from '../../../lib/prisma.js';

export class SolutionsService {
  async getPublicSolutions() {
    const solutions = await prisma.solution.findMany({
      where: {
        status: {
          not: 'DEPRECATED',
        },
      },
      orderBy: { order: 'asc' },
    });

    return solutions;
  }

  async getSolutionByName(name: string) {
    return prisma.solution.findUnique({
      where: { name },
    });
  }

  async getFeaturedSolutions() {
    return prisma.solution.findMany({
      where: {
        isFeatured: true,
        status: {
          not: 'DEPRECATED',
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  async getAvailableSolutions() {
    return prisma.solution.findMany({
      where: {
        status: 'AVAILABLE',
      },
      orderBy: { order: 'asc' },
    });
  }

  async getComingSoonSolutions() {
    return prisma.solution.findMany({
      where: {
        status: 'COMING_SOON',
      },
      orderBy: { order: 'asc' },
    });
  }

  async getSolutionsByType(type: string) {
    return prisma.solution.findMany({
      where: {
        type: type.toUpperCase() as any,
        status: {
          not: 'DEPRECATED',
        },
      },
      orderBy: { order: 'asc' },
    });
  }
}

export default new SolutionsService();