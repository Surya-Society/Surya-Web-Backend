// packages/server-admin/src/api/users/users.service.ts
import { prisma } from '../../lib/prisma.js';
import { Role, Status } from '../../../../../generated/prisma/index.js';
import argon2 from 'argon2';

export interface CreateUserInput {
  email: string;
  password: string;
  name: string;
  role?: Role;
  status?: Status;
  avatar?: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  role?: Role;
  status?: Status;
  avatar?: string;
}

export interface GetUsersOptions {
  role?: Role | 'all';
  status?: Status | 'all';
  search?: string;
  limit?: number;
  offset?: number;
}

export class UsersService {
  /**
   * Récupère tous les utilisateurs
   */
  async getAllUsers(options: GetUsersOptions = {}) {
    const { role, status, search, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (role && role !== 'all') {
      where.role = role;
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un utilisateur par son ID
   */
  async getUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });
  }

  /**
   * Récupère un utilisateur par son email
   */
  async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Crée un utilisateur
   */
  async createUser(data: CreateUserInput) {
    // Vérifier si l'email existe déjà
    const existingUser = await this.getUserByEmail(data.email);
    if (existingUser) {
      throw new Error('Cet email est déjà utilisé');
    }

    const hashedPassword = await argon2.hash(data.password);

    return prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || Role.VIEWER,
        status: data.status || Status.PENDING,
        avatar: data.avatar,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });
  }

  /**
   * Met à jour un utilisateur
   */
  async updateUser(id: string, data: UpdateUserInput) {
    // Si l'email est modifié, vérifier qu'il n'existe pas déjà
    if (data.email) {
      const existingUser = await this.getUserByEmail(data.email);
      if (existingUser && existingUser.id !== id) {
        throw new Error('Cet email est déjà utilisé');
      }
    }

    return prisma.user.update({
      where: { id },
      data: {
        email: data.email,
        name: data.name,
        role: data.role,
        status: data.status,
        avatar: data.avatar,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        lastLogin: true,
      },
    });
  }

  /**
   * Supprime un utilisateur
   */
  async deleteUser(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  }

  /**
   * Supprime plusieurs utilisateurs (bulk)
   */
  async deleteManyUsers(ids: string[]) {
    return prisma.user.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  /**
   * Bloque un utilisateur
   */
  async blockUser(id: string) {
    return prisma.user.update({
      where: { id },
      data: {
        status: Status.BLOCKED,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Active un utilisateur
   */
  async activateUser(id: string) {
    return prisma.user.update({
      where: { id },
      data: {
        status: Status.ACTIVE,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Récupère les statistiques des utilisateurs
   */
  async getStats() {
    const [total, active, blocked, pending, superAdmins, admins, editors, viewers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: Status.ACTIVE } }),
      prisma.user.count({ where: { status: Status.BLOCKED } }),
      prisma.user.count({ where: { status: Status.PENDING } }),
      prisma.user.count({ where: { role: Role.SUPER_ADMIN } }),
      prisma.user.count({ where: { role: Role.ADMIN } }),
      prisma.user.count({ where: { role: Role.EDITOR } }),
      prisma.user.count({ where: { role: Role.VIEWER } }),
    ]);

    return {
      total,
      active,
      blocked,
      pending,
      superAdmins,
      admins,
      editors,
      viewers,
    };
  }
}

export default new UsersService();