// packages/server-admin/src/app.ts

// ✅ Fix global : permet à JSON.stringify de sérialiser les BigInt automatiquement
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import config from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';
import { limiter } from './middleware/rateLimiter.js';
import { authMiddleware } from './middleware/auth.js';

// Routes
import authRouter from './api/auth/auth.routes.js';
import eventsRouter from './api/events/events.routes.js';
import commentsRouter from './api/comments/comments.routes.js';
import pricingRouter from './api/pricing/pricing.routes.js';
import usersRouter from './api/users/users.routes.js';
import teamRouter from './api/team/team.routes.js';
import statsRouter from './api/stats/stats.routes.js';
import messagesRouter from './api/messages/messages.routes.js';
import communityRouter from './api/community/community.routes.js';
import contactRouter from './api/contact/contact.routes.js';
import galleryRouter from './api/gallery/gallery.routes.js';
import solutionsRouter from './api/solutions/solutions.routes.js';
import newsRouter from './api/news/news.routes.js';

const app = express();
const PORT = config.port;

// ─── CORS (TOUT EN PREMIER) ──────────────────────────────────────────

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }
    
    if (config.nodeEnv === 'development') {
      callback(null, true);
      return;
    }
    
    if (config.allowedOrigins?.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400,
}));

// ─── COOKIE PARSER (IMMÉDIATEMENT APRÈS CORS) ──────────────────────

app.use(cookieParser());

// ─── SECURITY (APRÈS COOKIE PARSER) ──────────────────────────────────

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"],
    },
  },
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── RATE LIMITING ─────────────────────────────────────────────────────

if (config.nodeEnv === 'production') {
  app.use('/api', limiter);
}

// ─── LOGGING ──────────────────────────────────────────────────────────

app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(logger);

// ─── HEALTH CHECK ────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'surya-admin-api',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'surya-admin-api',
    timestamp: new Date().toISOString(),
  });
});

// ─── ROUTES ────────────────────────────────────────────────────────────

// ✅ Routes publiques (authentification)
app.use('/api/auth', authRouter);

// ✅ Routes admin (protégées par authMiddleware)
app.use('/api/admin/events', authMiddleware, eventsRouter);
app.use('/api/admin/comments', authMiddleware, commentsRouter);
app.use('/api/admin/pricing', authMiddleware, pricingRouter);
app.use('/api/admin/users', authMiddleware, usersRouter);
app.use('/api/admin/team', authMiddleware, teamRouter);
app.use('/api/admin/stats', authMiddleware, statsRouter);
app.use('/api/admin/messages', authMiddleware, messagesRouter);
app.use('/api/admin/community', authMiddleware, communityRouter);
app.use('/api/admin/contact-settings', authMiddleware, contactRouter);
app.use('/api/admin/gallery', authMiddleware, galleryRouter);
app.use('/api/admin/solutions', authMiddleware, solutionsRouter);
app.use('/api/admin/news', authMiddleware, newsRouter);

// ─── 404 HANDLER ──────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
  });
});

// ─── ERROR HANDLER ────────────────────────────────────────────────────

app.use(errorHandler);

// ─── START SERVER ────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 Admin API Server running on port ${PORT}`);
  console.log(`📊 Admin URL: http://localhost:${PORT}`);
  console.log(`🔐 Auth URL: http://localhost:${PORT}/api/auth`);
  console.log(`📰 News URL: http://localhost:${PORT}/api/admin/news`);
  console.log(`🖼️  Gallery URL: http://localhost:${PORT}/api/admin/gallery`);
  console.log(`🚀 Solutions URL: http://localhost:${PORT}/api/admin/solutions`);
  console.log(`👥 Users URL: http://localhost:${PORT}/api/admin/users`);
  console.log(`💬 Messages URL: http://localhost:${PORT}/api/admin/messages`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
});

export default app;