// packages/server-admin/src/api/auth/auth.routes.ts
import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  me,
  logout,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  changePassword,
  setPassword,
  checkMustChangePassword, // ✅ Assurez-vous que c'est importé
} from './auth.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

// Routes publiques
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refreshToken);

// Routes de réinitialisation de mot de passe (publiques)
router.post('/forgot-password', authLimiter, forgotPassword);
router.get('/verify-reset-token/:token', verifyResetToken);
router.post('/reset-password', authLimiter, resetPassword);

// Routes protégées
router.get('/me', authMiddleware, me);
router.post('/logout', authMiddleware, logout);
router.post('/change-password', authMiddleware, changePassword);
router.get('/check-must-change-password', authMiddleware, checkMustChangePassword); // ✅ Route bien définie

// Route admin
router.post('/set-password', authMiddleware, requireRole('SUPER_ADMIN', 'ADMIN'), setPassword);

export default router;