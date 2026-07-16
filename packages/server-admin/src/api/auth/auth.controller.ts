// packages/server-admin/src/api/auth/auth.controller.ts
import { Request, Response, NextFunction } from 'express';
import authService from './auth.service.js';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  ChangePasswordSchema,
  SetPasswordSchema,
} from './auth.validator.js';
import { ZodError, ZodIssue } from 'zod';

// ─── HELPERS ────────────────────────────────────────────────────────────

const extractId = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

const extractToken = (param: string | string[]): string => {
  return Array.isArray(param) ? param[0] : param;
};

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ─── CONTROLLERS ──────────────────────────────────────────────────────

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = RegisterSchema.parse(req.body);
    const result = await authService.register(validatedData);

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = LoginSchema.parse(req.body);
    const result = await authService.login(validatedData, res);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: result.user,
        mustChangePassword: result.mustChangePassword,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = RefreshTokenSchema.parse(req.body);
    const tokens = await authService.refreshToken(validatedData.refreshToken);

    // Mettre à jour le cookie
    res.cookie('auth_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      success: true,
      message: 'Token rafraîchi',
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié',
      });
    }

    const fullUser = await authService.getUserById(user.id);

    if (!fullUser) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.json({
      success: true,
      data: fullUser,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Supprimer les cookies
    res.clearCookie('auth_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/' });

    res.json({
      success: true,
      message: 'Déconnexion réussie',
    });
  } catch (error) {
    next(error);
  }
};

// ─── MOT DE PASSE OUBLIÉ ──────────────────────────────────────────────

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = ForgotPasswordSchema.parse(req.body);
    const { email } = validatedData;

    const resetToken = await authService.generateResetToken(email);

    console.log(`🔐 Token de réinitialisation pour ${email}: ${resetToken}`);

    res.json({
      success: true,
      message: 'Un email de réinitialisation a été envoyé',
      ...(process.env.NODE_ENV === 'development' && { resetToken }),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const verifyResetToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.params;
    const tokenValue = extractToken(token);
    
    if (!tokenValue) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide',
      });
    }

    const result = await authService.verifyResetToken(tokenValue);

    if (!result) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide ou expiré',
      });
    }

    res.json({
      success: true,
      data: {
        email: result.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = ResetPasswordSchema.parse(req.body);
    const { token, newPassword } = validatedData;

    await authService.resetPassword(token, newPassword);

    res.json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès',
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié',
      });
    }

    const validatedData = ChangePasswordSchema.parse(req.body);
    const { currentPassword, newPassword } = validatedData;

    await authService.changePassword(user.id, currentPassword, newPassword);

    res.json({
      success: true,
      message: 'Mot de passe changé avec succès',
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};

// ✅ NOUVELLE MÉTHODE: Vérifier si l'utilisateur doit changer son mot de passe
export const checkMustChangePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Non authentifié',
      });
    }

    const mustChangePassword = await authService.checkMustChangePassword(user.id);

    res.json({
      success: true,
      data: {
        mustChangePassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const setPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = SetPasswordSchema.parse(req.body);
    const { userId, newPassword } = validatedData;

    await authService.setPassword(userId, newPassword);

    res.json({
      success: true,
      message: 'Mot de passe défini avec succès',
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};