// packages/server-client/src/api/community/auth.service.ts
import { prisma } from '../../../lib/prisma.js';
import { CommunityStatus } from '../../../../../generated/prisma/index.js';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';

const JWT_SECRET = process.env.COMMUNITY_JWT_SECRET || 'community-super-secret-key-change-me';

// ✅ Configuration des cookies
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
  path: '/',
};

export class CommunityAuthService {
  /**
   * ✅ Génère un token JWT pour un membre
   */
  generateToken(id: string, email: string, role: string): string {
    return jwt.sign(
      { 
        id, 
        email, 
        role,
        type: 'community'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  /**
   * Connexion d'un membre de la communauté - AVEC COOKIES
   */
  async login(email: string, password: string, res: Response) {
    const member = await prisma.communityMember.findUnique({
      where: { email },
    });

    if (!member) {
      throw new Error('Email ou mot de passe incorrect');
    }

    if (member.status === CommunityStatus.BLOCKED) {
      throw new Error('Votre compte a été bloqué');
    }

    const isValid = await argon2.verify(member.password, password);
    if (!isValid) {
      throw new Error('Email ou mot de passe incorrect');
    }

    // Marquer comme en ligne
    await prisma.communityMember.update({
      where: { id: member.id },
      data: {
        isOnline: true,
        lastLogin: new Date(),
      },
    });

    // Générer un token
    const token = this.generateToken(member.id, member.email, member.role);

    // ✅ Stocker le token dans un cookie HttpOnly
    res.cookie('community_token', token, COOKIE_OPTIONS);

    const { password: _, ...memberWithoutPassword } = member;

    return {
      member: memberWithoutPassword,
      token,
    };
  }

  /**
   * Déconnexion d'un membre - AVEC SUPPRESSION DES COOKIES
   */
  async logout(id: string, res: Response) {
    // ✅ Supprimer le cookie
    res.clearCookie('community_token', { path: '/' });

    await prisma.communityMember.update({
      where: { id },
      data: {
        isOnline: false,
      },
    });
  }

  /**
   * Vérifie un token JWT de la communauté
   */
  verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        id: string;
        email: string;
        role: string;
        type: string;
      };
      
      if (decoded.type !== 'community') {
        throw new Error('Token invalide');
      }
      
      return decoded;
    } catch (error) {
      throw new Error('Token invalide ou expiré');
    }
  }

  /**
   * Récupère le token depuis les cookies ou l'Authorization header
   */
  getTokenFromRequest(req: Request): string | null {
    // 1. Vérifier dans les cookies
    const cookieToken = req.cookies?.community_token;
    if (cookieToken) {
      return cookieToken;
    }

    // 2. Vérifier dans l'Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    return null;
  }

  /**
   * Vérifie l'authentification depuis la requête
   */
  async authenticate(req: Request): Promise<{ id: string; email: string; role: string } | null> {
    const token = this.getTokenFromRequest(req);
    if (!token) {
      return null;
    }

    try {
      return this.verifyToken(token);
    } catch {
      return null;
    }
  }
}

export default new CommunityAuthService();