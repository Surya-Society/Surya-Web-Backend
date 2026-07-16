// packages/server-admin/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { prisma } from '../lib/prisma.js';

const JWT_SECRET = config.jwt.secret;

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    mustChangePassword?: boolean;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Lire le token depuis le cookie (priorité) ou le header Authorization (fallback)
    const cookieToken = req.cookies?.auth_token;
    const authHeader = req.headers.authorization;
    const headerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null;

    const token = cookieToken || headerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email: string;
      role: string;
    };

    // Récupérer l'utilisateur depuis la base de données
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        mustChangePassword: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    // Vérifier si le compte est bloqué
    if (user.status === 'BLOCKED') {
      return res.status(403).json({
        success: false,
        message: 'Compte bloqué. Contactez l\'administrateur.',
      });
    }

    // ✅ Vérifier si l'utilisateur doit changer son mot de passe
    // Exclure les routes liées au changement de mot de passe
    // ⚠️ req.path est RELATIF au point de montage du routeur (/api/auth),
    // donc pas de préfixe '/auth' ici — sinon la comparaison ne matche jamais
    const isPasswordChangeRoute = 
      req.path === '/set-password' || 
      req.path === '/change-password' ||
      req.path === '/logout' ||
      req.path === '/me' ||
      req.path === '/check-must-change-password' ||
      req.path === '/refresh';

    if (user.mustChangePassword && !isPasswordChangeRoute) {
      return res.status(403).json({
        success: false,
        message: 'Vous devez changer votre mot de passe avant de continuer',
        mustChangePassword: true,
      });
    }

    // Ajouter l'utilisateur à la requête
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    };
    
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        success: false,
        message: 'Token expiré',
        code: 'TOKEN_EXPIRED',
      });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide',
        code: 'INVALID_TOKEN',
      });
    }
    console.error('Auth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur d\'authentification',
    });
  }
};

// Middleware pour vérifier le rôle
export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé - Rôle insuffisant',
      });
    }

    next();
  };
};