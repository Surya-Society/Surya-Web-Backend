// packages/server-admin/src/middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodIssue } from 'zod';
import { Prisma } from '../../../../generated/prisma/index.js';
import { AppError } from '../utils/AppError.js';

// ─── TYPE POUR LES ERREURS PERSONNALISÉES ──────────────────────────

interface CustomError extends Error {
  statusCode?: number;
  code?: string;
  errors?: Array<{ field: string; message: string }>;
}

// ─── MESSAGES D'ERREUR PAR MODULE ────────────────────────────────────

const ERROR_MESSAGES = {
  // 📰 News
  NEWS: {
    NOT_FOUND: 'Actualité non trouvée',
    DUPLICATE: 'Une actualité avec ce titre existe déjà',
    INVALID_TYPE: 'Type d\'actualité invalide',
  },
  // 🚀 Solutions
  SOLUTION: {
    NOT_FOUND: 'Solution non trouvée',
    DUPLICATE: 'Une solution avec ce nom existe déjà',
    INVALID_TYPE: 'Type de solution invalide',
    INVALID_STATUS: 'Statut de solution invalide',
  },
  // 💰 Pricing
  PRICING: {
    NOT_FOUND: 'Plan tarifaire non trouvé',
    DUPLICATE: 'Un plan avec ce nom existe déjà',
    INVALID_PRICE: 'Le prix doit être un nombre positif',
  },
  // 📅 Events
  EVENT: {
    NOT_FOUND: 'Événement non trouvé',
    INVALID_STATUS: 'Statut d\'événement invalide',
    INVALID_CATEGORY: 'Catégorie d\'événement invalide',
    DUPLICATE: 'Un événement avec ce titre existe déjà',
  },
  // 👥 Team
  TEAM: {
    NOT_FOUND: 'Membre de l\'équipe non trouvé',
    DUPLICATE: 'Un membre avec ce nom existe déjà',
  },
  // 🖼️ Gallery
  GALLERY: {
    NOT_FOUND: 'Élément de galerie non trouvé',
    INVALID_SECTION: 'Section de galerie invalide',
    INVALID_TYPE: 'Type d\'élément de galerie invalide',
    DUPLICATE: 'Un élément avec ce titre existe déjà',
  },
  // ✉️ Messages
  MESSAGE: {
    NOT_FOUND: 'Message non trouvé',
    INVALID_EMAIL: 'Email invalide',
    DUPLICATE: 'Un message avec ce sujet existe déjà',
  },
  // 👤 Users
  USER: {
    NOT_FOUND: 'Utilisateur non trouvé',
    DUPLICATE: 'Cet email est déjà utilisé',
    INVALID_ROLE: 'Rôle utilisateur invalide',
    INVALID_PASSWORD: 'Mot de passe invalide',
  },
  // 👥 Community
  COMMUNITY: {
    NOT_FOUND: 'Membre de la communauté non trouvé',
    DUPLICATE: 'Cet email est déjà utilisé par un membre',
    INVALID_ROLE: 'Rôle communautaire invalide',
    BLOCKED: 'Ce membre a été bloqué',
  },
  // 🔐 Auth
  AUTH: {
    UNAUTHORIZED: 'Non autorisé',
    FORBIDDEN: 'Accès interdit',
    INVALID_CREDENTIALS: 'Email ou mot de passe incorrect',
    TOKEN_EXPIRED: 'Session expirée',
    INVALID_TOKEN: 'Token invalide',
  },
  // 📊 General
  GENERAL: {
    INTERNAL: 'Une erreur inattendue est survenue',
    NOT_FOUND: 'Ressource non trouvée',
    DUPLICATE: 'Cette ressource existe déjà',
    VALIDATION: 'Données invalides',
    DATABASE: 'Erreur de base de données',
    FOREIGN_KEY: 'Cette ressource est utilisée par d\'autres données',
  },
};

// ─── FONCTION POUR OBTENIR UN MESSAGE D'ERREUR ──────────────────────

const getErrorMessage = (code: string, defaultMessage: string): string => {
  // Parcourir tous les modules pour trouver le message
  for (const module of Object.values(ERROR_MESSAGES)) {
    if (module[code as keyof typeof module]) {
      return module[code as keyof typeof module];
    }
  }
  return defaultMessage;
};

// ─── MIDDLEWARE PRINCIPAL ─────────────────────────────────────────────

export const errorHandler = (
  err: Error | CustomError | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log de l'erreur
  console.error('❌ Erreur:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
    body: process.env.NODE_ENV === 'development' ? req.body : undefined,
    query: process.env.NODE_ENV === 'development' ? req.query : undefined,
    params: process.env.NODE_ENV === 'development' ? req.params : undefined,
  });

  // ─── 1️⃣ ERREUR APP ERROR (PERSONNALISÉE) ───────────────────────────

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      errors: err.errors,
    });
  }

  // ─── 2️⃣ ERREUR ZOD (VALIDATION) ────────────────────────────────────

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue: ZodIssue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    // Messages spécifiques par champ
    const fieldMessages = errors.map(e => `${e.field}: ${e.message}`).join(', ');
    
    return res.status(400).json({
      success: false,
      message: `Données invalides: ${fieldMessages}`,
      code: 'VALIDATION_ERROR',
      errors,
    });
  }

  // ─── 3️⃣ ERREUR PRISMA ───────────────────────────────────────────────

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Code P2002 = Unique constraint failed (duplicate)
    if (err.code === 'P2002') {
      const field = (err.meta?.target as string[])?.join(', ') || 'champ';
      const message = getErrorMessage('DUPLICATE', `Une entrée avec ce ${field} existe déjà`);
      return res.status(409).json({
        success: false,
        message,
        code: 'DUPLICATE_ENTRY',
        details: { field },
      });
    }

    // Code P2025 = Record not found
    if (err.code === 'P2025') {
      const message = getErrorMessage('NOT_FOUND', 'Ressource non trouvée');
      return res.status(404).json({
        success: false,
        message,
        code: 'NOT_FOUND',
      });
    }

    // Code P2003 = Foreign key constraint failed
    if (err.code === 'P2003') {
      const message = getErrorMessage('FOREIGN_KEY', 'Cette ressource est utilisée par d\'autres données');
      return res.status(400).json({
        success: false,
        message,
        code: 'FOREIGN_KEY_VIOLATION',
      });
    }

    // Code P2016 = Query interpretation error
    if (err.code === 'P2016') {
      return res.status(400).json({
        success: false,
        message: 'Erreur d\'interprétation de la requête',
        code: 'QUERY_ERROR',
        ...(process.env.NODE_ENV === 'development' && { 
          details: err.message,
          meta: err.meta,
        }),
      });
    }

    // Code P2020 = Value out of range
    if (err.code === 'P2020') {
      return res.status(400).json({
        success: false,
        message: 'Valeur hors limites',
        code: 'VALUE_OUT_OF_RANGE',
        ...(process.env.NODE_ENV === 'development' && { 
          details: err.message,
          meta: err.meta,
        }),
      });
    }

    // Code P2021 = Table not found
    if (err.code === 'P2021') {
      return res.status(500).json({
        success: false,
        message: 'Table de base de données introuvable',
        code: 'TABLE_NOT_FOUND',
        ...(process.env.NODE_ENV === 'development' && { 
          details: err.message,
        }),
      });
    }

    // Code P2022 = Column not found
    if (err.code === 'P2022') {
      return res.status(500).json({
        success: false,
        message: 'Colonne de base de données introuvable',
        code: 'COLUMN_NOT_FOUND',
        ...(process.env.NODE_ENV === 'development' && { 
          details: err.message,
        }),
      });
    }

    // Autres erreurs Prisma
    return res.status(400).json({
      success: false,
      message: 'Erreur de base de données',
      code: 'DATABASE_ERROR',
      ...(process.env.NODE_ENV === 'development' && { 
        prismaError: err.message,
        code: err.code,
        meta: err.meta,
      }),
    });
  }

  // ─── 4️⃣ ERREUR PRISMA VALIDATION ──────────────────────────────────

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation des données',
      code: 'PRISMA_VALIDATION_ERROR',
      ...(process.env.NODE_ENV === 'development' && { 
        details: err.message,
      }),
    });
  }

  // ─── 5️⃣ ERREUR PRISMA INITIALISATION ──────────────────────────────

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return res.status(500).json({
      success: false,
      message: 'Erreur de connexion à la base de données',
      code: 'DATABASE_CONNECTION_ERROR',
      ...(process.env.NODE_ENV === 'development' && { 
        details: err.message,
        errorCode: err.errorCode,
      }),
    });
  }

  // ─── 6️⃣ ERREUR PRISMA RUST (PANIQUE) ──────────────────────────────

  if (err instanceof Prisma.PrismaClientRustPanicError) {
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du moteur de base de données',
      code: 'DATABASE_PANIC',
      ...(process.env.NODE_ENV === 'development' && { 
        details: err.message,
      }),
    });
  }

  // ─── 7️⃣ ERREUR PERSONNALISÉE AVEC STATUS CODE ──────────────────────

  const customErr = err as CustomError;
  if (customErr.statusCode) {
    const statusCode = customErr.statusCode;
    const message = customErr.message || 'Une erreur est survenue';
    const code = customErr.code || 'CUSTOM_ERROR';
    const errors = customErr.errors;

    return res.status(statusCode).json({
      success: false,
      message,
      code,
      errors,
      ...(process.env.NODE_ENV === 'development' && { 
        stack: err.stack,
        name: err.name,
      }),
    });
  }

  // ─── 8️⃣ ERREURS SPÉCIFIQUES PAR MODULE (DÉTECTION PAR MESSAGE) ────

  const errorMessage = err.message || '';

  // 📰 News
  if (errorMessage.includes('Actualité')) {
    if (errorMessage.includes('non trouvée')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NEWS.NOT_FOUND,
        code: 'NEWS_NOT_FOUND',
      });
    }
  }

  // 🚀 Solutions
  if (errorMessage.includes('Solution')) {
    if (errorMessage.includes('non trouvée')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.SOLUTION.NOT_FOUND,
        code: 'SOLUTION_NOT_FOUND',
      });
    }
    if (errorMessage.includes('existe déjà')) {
      return res.status(409).json({
        success: false,
        message: ERROR_MESSAGES.SOLUTION.DUPLICATE,
        code: 'SOLUTION_NAME_EXISTS',
      });
    }
  }

  // 💰 Pricing
  if (errorMessage.includes('Plan')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.PRICING.NOT_FOUND,
        code: 'PRICING_PLAN_NOT_FOUND',
      });
    }
  }

  // 📅 Events
  if (errorMessage.includes('Événement') || errorMessage.includes('Event')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.EVENT.NOT_FOUND,
        code: 'EVENT_NOT_FOUND',
      });
    }
  }

  // 👥 Team
  if (errorMessage.includes('Membre de l\'équipe') || errorMessage.includes('Team member')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.TEAM.NOT_FOUND,
        code: 'TEAM_MEMBER_NOT_FOUND',
      });
    }
  }

  // 🖼️ Gallery
  if (errorMessage.includes('Galerie') || errorMessage.includes('Gallery')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.GALLERY.NOT_FOUND,
        code: 'GALLERY_ITEM_NOT_FOUND',
      });
    }
    if (errorMessage.includes('Section') || errorMessage.includes('section')) {
      return res.status(400).json({
        success: false,
        message: ERROR_MESSAGES.GALLERY.INVALID_SECTION,
        code: 'INVALID_GALLERY_SECTION',
      });
    }
  }

  // ✉️ Messages
  if (errorMessage.includes('Message')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.MESSAGE.NOT_FOUND,
        code: 'MESSAGE_NOT_FOUND',
      });
    }
    if (errorMessage.includes('Email') && errorMessage.includes('invalide')) {
      return res.status(400).json({
        success: false,
        message: ERROR_MESSAGES.MESSAGE.INVALID_EMAIL,
        code: 'INVALID_EMAIL',
      });
    }
  }

  // 👤 Users
  if (errorMessage.includes('Utilisateur') || errorMessage.includes('User')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.USER.NOT_FOUND,
        code: 'USER_NOT_FOUND',
      });
    }
    if (errorMessage.includes('email') && errorMessage.includes('déjà utilisé')) {
      return res.status(409).json({
        success: false,
        message: ERROR_MESSAGES.USER.DUPLICATE,
        code: 'EMAIL_ALREADY_EXISTS',
      });
    }
  }

  // 👥 Community
  if (errorMessage.includes('Communauté') || errorMessage.includes('Community')) {
    if (errorMessage.includes('non trouvé')) {
      return res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.COMMUNITY.NOT_FOUND,
        code: 'COMMUNITY_MEMBER_NOT_FOUND',
      });
    }
    if (errorMessage.includes('bloqué')) {
      return res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.COMMUNITY.BLOCKED,
        code: 'MEMBER_BLOCKED',
      });
    }
  }

  // 🔐 Auth
  if (errorMessage.includes('Non autorisé') || errorMessage.includes('Unauthorized')) {
    return res.status(401).json({
      success: false,
      message: ERROR_MESSAGES.AUTH.UNAUTHORIZED,
      code: 'UNAUTHORIZED',
    });
  }

  if (errorMessage.includes('Accès interdit') || errorMessage.includes('Forbidden')) {
    return res.status(403).json({
      success: false,
      message: ERROR_MESSAGES.AUTH.FORBIDDEN,
      code: 'FORBIDDEN',
    });
  }

  if (errorMessage.includes('Email ou mot de passe incorrect')) {
    return res.status(401).json({
      success: false,
      message: ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS,
      code: 'INVALID_CREDENTIALS',
    });
  }

  if (errorMessage.includes('Session expirée')) {
    return res.status(401).json({
      success: false,
      message: ERROR_MESSAGES.AUTH.TOKEN_EXPIRED,
      code: 'TOKEN_EXPIRED',
    });
  }

  // ─── 9️⃣ ERREUR GÉNÉRIQUE (FALLBACK) ──────────────────────────────

  console.error('❌ Erreur non gérée:', err);
  return res.status(500).json({
    success: false,
    message: ERROR_MESSAGES.GENERAL.INTERNAL,
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      name: err.name,
      message: err.message,
    }),
  });
};

// ─── EXPORT DES MESSAGES D'ERREUR POUR LES AUTRES FICHIERS ──────────

export { ERROR_MESSAGES };