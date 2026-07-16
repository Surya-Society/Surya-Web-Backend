// packages/server-client/src/api/community/community.controller.ts
import { Request, Response, NextFunction } from 'express';
import communityService from './community.service.js';
import authService from './auth.service.js';
import emailValidationService from './email-validation.service.js';
import { 
  CreateCommunityMemberSchema, 
  GetCommunityMembersSchema,
  LoginSchema 
} from './community.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

// ──────────────────────────────────────────────────────────────────────────────
//  ROUTES PUBLIQUES
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Récupère les membres actifs de la communauté (public)
 * GET /api/community/public
 */
export const getMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = GetCommunityMembersSchema.parse(req.query);
    
    const result = await communityService.getMembers({
      status: 'ACTIVE',
      limit: query.limit,
      offset: query.offset,
    });

    res.json({
      success: true,
      data: result.data,
      meta: result.meta,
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

/**
 * Crée un nouveau membre de la communauté (inscription)
 * POST /api/community/join
 */
export const createMember = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = CreateCommunityMemberSchema.parse(req.body);
    
    // ✅ Validation SIMPLIFIÉE de l'email (format + domaine, sans SMTP)
    const validation = await emailValidationService.validateEmail(validatedData.email);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.reason || 'Email invalide',
        details: validation.details,
      });
    }

    const member = await communityService.createMember(validatedData);

    // ✅ Après inscription, on connecte automatiquement l'utilisateur
    const token = authService.generateToken(member.id, member.email, member.role);
    res.cookie('community_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    // ✅ Marquer comme en ligne
    await communityService.markOnline(member.id);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie ! Bienvenue dans la communauté Surya.',
      data: {
        id: member.id,
        name: member.name,
        email: member.email,
        status: member.status,
        role: member.role,
        joinedAt: member.joinedAt,
        token,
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
    if (error instanceof Error) {
      if (error.message === 'Cet email est déjà utilisé') {
        return res.status(409).json({
          success: false,
          message: error.message,
        });
      }
      if (error.message.startsWith('Email invalide:')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }
    next(error);
  }
};

/**
 * Connexion d'un membre de la communauté
 * POST /api/community/login
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = LoginSchema.parse(req.body);
    
    // ✅ Passer res pour les cookies
    const result = await authService.login(email, password, res);

    // ✅ Marquer comme en ligne
    await communityService.markOnline(result.member.id);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        member: result.member,
        token: result.token,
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
    if (error instanceof Error) {
      if (error.message === 'Email ou mot de passe incorrect') {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }
      if (error.message === 'Votre compte a été bloqué') {
        return res.status(403).json({
          success: false,
          message: error.message,
        });
      }
    }
    next(error);
  }
};

// ──────────────────────────────────────────────────────────────────────────────
//  ROUTES PROTÉGÉES (nécessite authentification)
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Déconnexion d'un membre
 * POST /api/community/logout
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Récupérer le token depuis les cookies
    const token = req.cookies?.community_token;
    
    if (token) {
      try {
        // Vérifier le token et récupérer l'ID
        const decoded = authService.verifyToken(token);
        // ✅ Passer res pour supprimer le cookie
        await authService.logout(decoded.id, res);
      } catch {
        // Token invalide, on supprime juste le cookie
        res.clearCookie('community_token', { path: '/' });
      }
    } else {
      res.clearCookie('community_token', { path: '/' });
    }
    
    res.json({
      success: true,
      message: 'Déconnexion réussie',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * ✅ Récupère le profil de l'utilisateur connecté
 * GET /api/community/me
 * 
 * MODIFICATION: Retourne 200 avec data: null si non authentifié
 * pour éviter les boucles infinies côté frontend
 */
export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Récupérer le token depuis les cookies
    const token = req.cookies?.community_token;
    
    // ✅ Si pas de token, retourner 200 avec data: null
    if (!token) {
      return res.json({
        success: true,
        data: null,
        isAuthenticated: false,
      });
    }

    // Vérifier le token
    let decoded;
    try {
      decoded = authService.verifyToken(token);
    } catch {
      // ✅ Token invalide, retourner 200 avec data: null
      return res.json({
        success: true,
        data: null,
        isAuthenticated: false,
      });
    }

    // Récupérer le membre
    const member = await communityService.getMemberById(decoded.id);
    
    if (!member) {
      return res.json({
        success: true,
        data: null,
        isAuthenticated: false,
      });
    }
    
    // Exclure le mot de passe
    const { password: _, ...memberWithoutPassword } = member;
    
    res.json({
      success: true,
      data: memberWithoutPassword,
      isAuthenticated: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Vérifie si l'utilisateur est authentifié
 * GET /api/community/check-auth
 */
export const checkAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.community_token;
    
    if (!token) {
      return res.json({
        success: true,
        isAuthenticated: false,
      });
    }

    try {
      const decoded = authService.verifyToken(token);
      const member = await communityService.getMemberById(decoded.id);
      
      if (!member) {
        return res.json({
          success: true,
          isAuthenticated: false,
        });
      }

      const { password: _, ...memberWithoutPassword } = member;
      
      return res.json({
        success: true,
        isAuthenticated: true,
        data: memberWithoutPassword,
      });
    } catch {
      return res.json({
        success: true,
        isAuthenticated: false,
      });
    }
  } catch (error) {
    next(error);
  }
};

// --------


// // packages/server-client/src/api/community/community.controller.ts
// import { Request, Response, NextFunction } from 'express';
// import communityService from './community.service.js';
// import authService from './auth.service.js';
// import emailValidationService from './email-validation.service.js';
// import { 
//   CreateCommunityMemberSchema, 
//   GetCommunityMembersSchema,
//   LoginSchema 
// } from './community.validator.js';
// import { ZodError, ZodIssue } from 'zod';

// const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
//   return error.issues.map((issue: ZodIssue) => ({
//     field: issue.path.join('.'),
//     message: issue.message,
//   }));
// };

// // ──────────────────────────────────────────────────────────────────────────────
// //  ROUTES PUBLIQUES
// // ──────────────────────────────────────────────────────────────────────────────

// /**
//  * Récupère les membres actifs de la communauté (public)
//  * GET /api/community/public
//  */
// export const getMembers = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const query = GetCommunityMembersSchema.parse(req.query);
    
//     const result = await communityService.getMembers({
//       status: 'ACTIVE',
//       limit: query.limit,
//       offset: query.offset,
//     });

//     res.json({
//       success: true,
//       data: result.data,
//       meta: result.meta,
//     });
//   } catch (error) {
//     if (error instanceof ZodError) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation error',
//         errors: formatZodErrors(error),
//       });
//     }
//     next(error);
//   }
// };

// /**
//  * ✅ Crée un nouveau membre de la communauté (inscription)
//  * MODIFIÉ : ne connecte plus automatiquement l'utilisateur. Le compte
//  * reste en attente (PENDING) tant que l'email n'a pas été confirmé
//  * via le lien envoyé — voir verifyEmail ci-dessous.
//  * POST /api/community/join
//  */
// export const createMember = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const validatedData = CreateCommunityMemberSchema.parse(req.body);
    
//     // ✅ Validation de l'email (format + domaine, sans SMTP)
//     const validation = await emailValidationService.validateEmail(validatedData.email);
//     if (!validation.valid) {
//       return res.status(400).json({
//         success: false,
//         message: validation.reason || 'Email invalide',
//         details: validation.details,
//       });
//     }

//     // ✅ Langue pour le contenu de l'email de confirmation
//     const language = (req.body.language === 'en' ? 'en' : 'fr') as 'fr' | 'en';

//     const member = await communityService.createMember({ ...validatedData, language });

//     // ✅ Plus de connexion automatique ni de cookie ici — le compte
//     // n'est pas encore actif tant que l'email n'est pas confirmé
//     res.status(201).json({
//       success: true,
//       message: language === 'fr'
//         ? 'Inscription reçue ! Vérifiez votre boîte mail pour confirmer votre adresse.'
//         : 'Registration received! Check your inbox to confirm your email address.',
//       data: {
//         id: member.id,
//         name: member.name,
//         email: member.email,
//         status: member.status,
//       },
//     });
//   } catch (error) {
//     if (error instanceof ZodError) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation error',
//         errors: formatZodErrors(error),
//       });
//     }
//     if (error instanceof Error) {
//       if (error.message === 'Cet email est déjà utilisé') {
//         return res.status(409).json({
//           success: false,
//           message: error.message,
//         });
//       }
//       if (error.message.startsWith('Email invalide')) {
//         return res.status(400).json({
//           success: false,
//           message: error.message,
//         });
//       }
//       if (error.message.includes('email de confirmation')) {
//         return res.status(502).json({
//           success: false,
//           message: error.message,
//         });
//       }
//     }
//     next(error);
//   }
// };

// /**
//  * ✅ NOUVEAU : Confirme l'adresse email via le token reçu par lien
//  * Active le compte (PENDING → ACTIVE) et connecte automatiquement
//  * l'utilisateur une fois la confirmation réussie.
//  * GET /api/community/verify-email/:token
//  */
// export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const { token } = req.params;

//     if (!token) {
//       return res.status(400).json({
//         success: false,
//         message: 'Token manquant',
//       });
//     }

//     const member = await communityService.verifyEmail(token);

//     // ✅ Connexion automatique une fois l'email confirmé
//     const jwtToken = authService.generateToken(member.id, member.email, member.role);
//     res.cookie('community_token', jwtToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: 'lax' as const,
//       maxAge: 7 * 24 * 60 * 60 * 1000,
//       path: '/',
//     });

//     await communityService.markOnline(member.id);

//     res.json({
//       success: true,
//       message: 'Email confirmé avec succès ! Bienvenue dans la communauté Surya.',
//       data: {
//         id: member.id,
//         name: member.name,
//         email: member.email,
//         status: member.status,
//         role: member.role,
//         joinedAt: member.joinedAt,
//         token: jwtToken,
//       },
//     });
//   } catch (error) {
//     if (error instanceof Error && error.message.includes('invalide ou expiré')) {
//       return res.status(400).json({
//         success: false,
//         message: error.message,
//       });
//     }
//     next(error);
//   }
// };

// /**
//  * ✅ NOUVEAU : Renvoie un nouvel email de confirmation
//  * Utile si le lien précédent a expiré (24h) ou n'a jamais été reçu.
//  * POST /api/community/resend-verification
//  */
// export const resendVerification = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const { email, language } = req.body;

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: 'Email requis',
//       });
//     }

//     await communityService.resendVerificationEmail(
//       email,
//       language === 'en' ? 'en' : 'fr'
//     );

//     res.json({
//       success: true,
//       message: 'Un nouvel email de confirmation a été envoyé.',
//     });
//   } catch (error) {
//     if (error instanceof Error) {
//       return res.status(400).json({
//         success: false,
//         message: error.message,
//       });
//     }
//     next(error);
//   }
// };

// /**
//  * Connexion d'un membre de la communauté
//  * POST /api/community/login
//  */
// export const login = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const { email, password } = LoginSchema.parse(req.body);
    
//     // ✅ Passer res pour les cookies
//     const result = await authService.login(email, password, res);

//     // ✅ Marquer comme en ligne
//     await communityService.markOnline(result.member.id);

//     res.json({
//       success: true,
//       message: 'Connexion réussie',
//       data: {
//         member: result.member,
//         token: result.token,
//       },
//     });
//   } catch (error) {
//     if (error instanceof ZodError) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation error',
//         errors: formatZodErrors(error),
//       });
//     }
//     if (error instanceof Error) {
//       if (error.message === 'Email ou mot de passe incorrect') {
//         return res.status(401).json({
//           success: false,
//           message: error.message,
//         });
//       }
//       if (error.message === 'Votre compte a été bloqué') {
//         return res.status(403).json({
//           success: false,
//           message: error.message,
//         });
//       }
//       // ✅ NOUVEAU : compte pas encore vérifié
//       if (error.message.includes('confirmer votre adresse email')) {
//         return res.status(403).json({
//           success: false,
//           message: error.message,
//           code: 'EMAIL_NOT_VERIFIED',
//         });
//       }
//     }
//     next(error);
//   }
// };

// // ──────────────────────────────────────────────────────────────────────────────
// //  ROUTES PROTÉGÉES (nécessite authentification)
// // ──────────────────────────────────────────────────────────────────────────────

// /**
//  * Déconnexion d'un membre
//  * POST /api/community/logout
//  */
// export const logout = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     // Récupérer le token depuis les cookies
//     const token = req.cookies?.community_token;
    
//     if (token) {
//       try {
//         // Vérifier le token et récupérer l'ID
//         const decoded = authService.verifyToken(token);
//         // ✅ Passer res pour supprimer le cookie
//         await authService.logout(decoded.id, res);
//       } catch {
//         // Token invalide, on supprime juste le cookie
//         res.clearCookie('community_token', { path: '/' });
//       }
//     } else {
//       res.clearCookie('community_token', { path: '/' });
//     }
    
//     res.json({
//       success: true,
//       message: 'Déconnexion réussie',
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// /**
//  * ✅ Récupère le profil de l'utilisateur connecté
//  * GET /api/community/me
//  * 
//  * MODIFICATION: Retourne 200 avec data: null si non authentifié
//  * pour éviter les boucles infinies côté frontend
//  */
// export const me = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     // Récupérer le token depuis les cookies
//     const token = req.cookies?.community_token;
    
//     // ✅ Si pas de token, retourner 200 avec data: null
//     if (!token) {
//       return res.json({
//         success: true,
//         data: null,
//         isAuthenticated: false,
//       });
//     }

//     // Vérifier le token
//     let decoded;
//     try {
//       decoded = authService.verifyToken(token);
//     } catch {
//       // ✅ Token invalide, retourner 200 avec data: null
//       return res.json({
//         success: true,
//         data: null,
//         isAuthenticated: false,
//       });
//     }

//     // Récupérer le membre
//     const member = await communityService.getMemberById(decoded.id);
    
//     if (!member) {
//       return res.json({
//         success: true,
//         data: null,
//         isAuthenticated: false,
//       });
//     }
    
//     // Exclure le mot de passe
//     const { password: _, ...memberWithoutPassword } = member;
    
//     res.json({
//       success: true,
//       data: memberWithoutPassword,
//       isAuthenticated: true,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// /**
//  * Vérifie si l'utilisateur est authentifié
//  * GET /api/community/check-auth
//  */
// export const checkAuth = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const token = req.cookies?.community_token;
    
//     if (!token) {
//       return res.json({
//         success: true,
//         isAuthenticated: false,
//       });
//     }

//     try {
//       const decoded = authService.verifyToken(token);
//       const member = await communityService.getMemberById(decoded.id);
      
//       if (!member) {
//         return res.json({
//           success: true,
//           isAuthenticated: false,
//         });
//       }

//       const { password: _, ...memberWithoutPassword } = member;
      
//       return res.json({
//         success: true,
//         isAuthenticated: true,
//         data: memberWithoutPassword,
//       });
//     } catch {
//       return res.json({
//         success: true,
//         isAuthenticated: false,
//       });
//     }
//   } catch (error) {
//     next(error);
//   }
// };