// packages/server-client/src/api/community/community.routes.ts
import { Router } from 'express';
import { 
  createMember,
  login,
  logout,
  me
} from './community.controller.js';
import { limiter } from '../../middleware/rateLimiter.js';

const router = Router();

// ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────

// Inscription (rejoindre la communauté)
router.post('/join', limiter, createMember);

// Connexion
router.post('/login', limiter, login);

// ─── ROUTES PROTÉGÉES ──────────────────────────────────────────────────

// Déconnexion
router.post('/logout', logout);

// Profil utilisateur connecté
router.get('/me', me);

export default router;

// // packages/server-client/src/api/community/community.routes.ts
// import { Router } from 'express';
// import { 
//   createMember,
//   login,
//   logout,
//   me,
//   verifyEmail,
//   resendVerification,
// } from './community.controller.js';
// import { limiter } from '../../middleware/rateLimiter.js';

// const router = Router();

// // ─── ROUTES PUBLIQUES ──────────────────────────────────────────────────

// // Inscription (rejoindre la communauté)
// router.post('/join', limiter, createMember);

// // Connexion
// router.post('/login', limiter, login);

// // ✅ Confirmation de l'email via le lien envoyé
// router.get('/verify-email/:token', limiter, verifyEmail);

// // ✅ Renvoyer un email de confirmation
// router.post('/resend-verification', limiter, resendVerification);

// // ─── ROUTES PROTÉGÉES ──────────────────────────────────────────────────

// // Déconnexion
// router.post('/logout', logout);

// // Profil utilisateur connecté
// router.get('/me', me);

// export default router;