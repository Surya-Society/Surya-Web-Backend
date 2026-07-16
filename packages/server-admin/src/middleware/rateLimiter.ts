// packages/server-admin/src/middleware/rateLimiter.ts
import rateLimit from 'express-rate-limit';
import config from '../config/index.js';

// ✅ Augmenter la limite pour le développement
export const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: process.env.NODE_ENV === 'development' ? 1000 : config.rateLimit.max,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 500 : 20,
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.',
  },
});