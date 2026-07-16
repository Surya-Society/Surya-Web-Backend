// packages/server-admin/src/api/auth/auth.service.ts
import { prisma } from '../../lib/prisma.js';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import crypto from 'crypto';
import config from '../../config/index.js';
import { Response } from 'express';
import { Role, Status } from '../../../../../generated/prisma/index.js';

const JWT_SECRET = config.jwt.secret;
const JWT_EXPIRES_IN = config.jwt.expiresIn || '7d';

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export class AuthService {
  async register(data: RegisterData) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Cet email est déjà utilisé');
    }

    const hashedPassword = await argon2.hash(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || Role.VIEWER,
        status: Status.PENDING,
        mustChangePassword: true,
      },
    });

    const tokens = this.generateTokens(user);
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      tokens,
    };
  }

  async login(data: LoginData, res: Response) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error('Email ou mot de passe incorrect');
    }

    if (user.status === Status.BLOCKED) {
      throw new Error('Votre compte a été bloqué. Contactez l\'administrateur.');
    }

    const isValidPassword = await argon2.verify(user.password, data.password);

    if (!isValidPassword) {
      throw new Error('Email ou mot de passe incorrect');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    const tokens = this.generateTokens(user);

    // Stocker le token dans un cookie HttpOnly
    res.cookie('auth_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    if (tokens.refreshToken) {
      res.cookie('refresh_token', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      mustChangePassword: user.mustChangePassword,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, JWT_SECRET) as {
        id: string;
        email: string;
        role: string;
      };

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Token de rafraîchissement invalide');
    }
  }

  private generateTokens(user: any): AuthTokens {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    const refreshToken = jwt.sign(payload, JWT_SECRET, {
      expiresIn: '30d',
    } as jwt.SignOptions);

    return {
      accessToken,
      refreshToken,
    };
  }

  verifyToken(token: string) {
    try {
      return jwt.verify(token, JWT_SECRET) as {
        id: string;
        email: string;
        role: string;
      };
    } catch (error) {
      throw new Error('Token invalide ou expiré');
    }
  }

  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        lastLogin: true,
        mustChangePassword: true,
      },
    });

    return user;
  }

  // ─── GESTION DES MOTS DE PASSE ──────────────────────────────────────

  async generateResetToken(email: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Aucun utilisateur trouvé avec cet email');
    }

    if (user.status === Status.BLOCKED) {
      throw new Error('Ce compte est bloqué. Contactez l\'administrateur.');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    return resetToken;
  }

  async verifyResetToken(token: string): Promise<{ userId: string; email: string } | null> {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email,
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new Error('Token invalide ou expiré');
    }

    const isSame = await argon2.verify(user.password, newPassword);
    if (isSame) {
      throw new Error('Le nouveau mot de passe doit être différent de l\'ancien');
    }

    const hashedPassword = await argon2.hash(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
    });

    return true;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    const isValid = await argon2.verify(user.password, currentPassword);
    if (!isValid) {
      throw new Error('Mot de passe actuel incorrect');
    }

    const isSame = await argon2.verify(user.password, newPassword);
    if (isSame) {
      throw new Error('Le nouveau mot de passe doit être différent');
    }

    const hashedPassword = await argon2.hash(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
        passwordChangedAt: new Date(),
      },
    });

    return true;
  }

  // ✅ CORRECTION: setPassword doit mettre mustChangePassword à false
  async setPassword(userId: string, newPassword: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    const hashedPassword = await argon2.hash(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        mustChangePassword: false, // ✅ CORRECTION: false au lieu de true
        passwordChangedAt: new Date(),
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return true;
  }

  // ✅ NOUVEAU: Méthode pour vérifier si l'utilisateur doit changer son mot de passe
  async checkMustChangePassword(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mustChangePassword: true },
    });

    return user?.mustChangePassword || false;
  }

  async cleanupExpiredResetTokens(): Promise<void> {
    await prisma.user.updateMany({
      where: {
        resetTokenExpiry: {
          lt: new Date(),
        },
      },
      data: {
        resetToken: null,
        resetTokenExpiry: null,
      },
    });
  }
}

export default new AuthService();