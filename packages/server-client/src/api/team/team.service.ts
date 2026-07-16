// packages/server-client/src/api/team/team.service.ts
import { prisma } from '../../../lib/prisma.js';
import { TeamStatus } from '../../../../../generated/prisma/index.js';

export interface TeamMemberResponse {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  social: {
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  order: number;
}

// Helper pour convertir le champ social JSON en objet typé
const parseSocial = (social: any): { linkedin?: string; github?: string; twitter?: string } => {
  if (!social) return {};
  if (typeof social === 'object' && social !== null) {
    return {
      linkedin: social.linkedin || undefined,
      github: social.github || undefined,
      twitter: social.twitter || undefined,
    };
  }
  return {};
};

export class TeamService {
  /**
   * Récupère les membres actifs de l'équipe (public)
   */
  async getActiveMembers(): Promise<TeamMemberResponse[]> {
    const members = await prisma.teamMember.findMany({
      where: {
        status: TeamStatus.ACTIVE,
      },
      orderBy: {
        order: 'asc',
      },
      select: {
        id: true,
        name: true,
        role: true,
        bio: true,
        image: true,
        social: true,
        order: true,
      },
    });

    return members.map((member) => ({
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      image: member.image,
      social: parseSocial(member.social),
      order: member.order,
    }));
  }

  /**
   * Récupère un membre par son ID (public)
   */
  async getMemberById(id: string): Promise<TeamMemberResponse | null> {
    const member = await prisma.teamMember.findUnique({
      where: {
        id,
        status: TeamStatus.ACTIVE,
      },
      select: {
        id: true,
        name: true,
        role: true,
        bio: true,
        image: true,
        social: true,
        order: true,
      },
    });

    if (!member) return null;

    return {
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      image: member.image,
      social: parseSocial(member.social),
      order: member.order,
    };
  }

  /**
   * Récupère les fondateurs (CEO, CTO, etc.)
   */
  async getFounders(): Promise<TeamMemberResponse[]> {
    const members = await prisma.teamMember.findMany({
      where: {
        status: TeamStatus.ACTIVE,
        OR: [
          { role: { contains: 'CEO', mode: 'insensitive' } },
          { role: { contains: 'Co-fondateur', mode: 'insensitive' } },
          { role: { contains: 'CTO', mode: 'insensitive' } },
          { role: { contains: 'Founder', mode: 'insensitive' } },
        ],
      },
      orderBy: {
        order: 'asc',
      },
      select: {
        id: true,
        name: true,
        role: true,
        bio: true,
        image: true,
        social: true,
        order: true,
      },
    });

    return members.map((member) => ({
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      image: member.image,
      social: parseSocial(member.social),
      order: member.order,
    }));
  }

  /**
   * Récupère les membres par rôle
   */
  async getMembersByRole(role: string): Promise<TeamMemberResponse[]> {
    const members = await prisma.teamMember.findMany({
      where: {
        status: TeamStatus.ACTIVE,
        role: {
          contains: role,
          mode: 'insensitive',
        },
      },
      orderBy: {
        order: 'asc',
      },
      select: {
        id: true,
        name: true,
        role: true,
        bio: true,
        image: true,
        social: true,
        order: true,
      },
    });

    return members.map((member) => ({
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      image: member.image,
      social: parseSocial(member.social),
      order: member.order,
    }));
  }
}

export default new TeamService();