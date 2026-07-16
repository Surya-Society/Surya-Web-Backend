// packages/server-client/src/app.ts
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

// Routes
import eventsRouter from './api/events/events.routes.js';
import commentsRouter from './api/comments/comments.routes.js';
import pricingRouter from './api/pricing/pricing.routes.js';
import contactRouter from './api/contact/contact.routes.js';
import communityRouter from './api/community/community.routes.js';
import messagesRouter from './api/messages/messages.routes.js';
import teamRouter from './api/team/team.routes.js';
import galleryRouter from './api/gallery/gallery.routes.js';
import newsRouter from './api/news/news.routes.js';
import solutionsRouter from './api/solutions/solutions.routes.js';

const app = express();
const PORT = config.port;

// ─── CORS ──────────────────────────────────────────────────────────────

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
    
    if (config.allowedOrigins.includes(origin)) {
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

// ─── COOKIE PARSER (AVANT LES ROUTES) ──────────────────────────────

app.use(cookieParser());

// ─── SECURITY ──────────────────────────────────────────────────────────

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
    service: 'surya-client-api',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'surya-client-api',
    timestamp: new Date().toISOString(),
    debugMarker: 'VERSION-TEST-123', 
  });
});

// ─── ROUTES ────────────────────────────────────────────────────────────

app.use('/api/events', eventsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/pricing', pricingRouter); // ✅ Route pricing
app.use('/api/contact-settings', contactRouter);
app.use('/api/community', communityRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/team', teamRouter);
app.use('/api/gallery', galleryRouter);
app.use('/api/news', newsRouter);
app.use('/api/solutions', solutionsRouter); // ✅ Route solutions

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
console.log('🔍 BUILD MARKER: ', Date.now());
app.listen(PORT, () => {
  console.log(`🚀 Client API Server running on port ${PORT}`);
  console.log(`📱 Client URL: http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
  console.log(`📋 Routes enregistrées:`);
  console.log(`   ✅ GET  /api/team`);
  console.log(`   ✅ GET  /api/team/founders`);
  console.log(`   ✅ GET  /api/team/role/:role`);
  console.log(`   ✅ GET  /api/team/:id`);
  console.log(`   ✅ GET  /api/pricing`);
  console.log(`   ✅ GET  /api/pricing/stats`);
  console.log(`   ✅ GET  /api/solutions/public`);
});

export default app;



// // packages/server-client/src/app.ts
// import express from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import compression from 'compression';
// import morgan from 'morgan';
// import cookieParser from 'cookie-parser';
// import config from './config/index.js';
// import { errorHandler } from './middleware/errorHandler.js';
// import { logger } from './middleware/logger.js';
// import { limiter } from './middleware/rateLimiter.js';

// // Routes
// import eventsRouter from './api/events/events.routes.js';
// import commentsRouter from './api/comments/comments.routes.js';
// import pricingRouter from './api/pricing/pricing.routes.js';
// import contactRouter from './api/contact/contact.routes.js';
// import communityRouter from './api/community/community.routes.js';
// import messagesRouter from './api/messages/messages.routes.js';
// import teamRouter from './api/team/team.routes.js';
// import galleryRouter from './api/gallery/gallery.routes.js';
// import newsRouter from './api/news/news.routes.js';
// import solutionsRouter from './api/solutions/solutions.routes.js';

// const app = express();
// const PORT = config.port;

// // ─── CORS ──────────────────────────────────────────────────────────────

// app.use(cors({
//   origin: (origin, callback) => {
//     if (!origin) {
//       callback(null, true);
//       return;
//     }
    
//     if (config.nodeEnv === 'development') {
//       callback(null, true);
//       return;
//     }
    
//     if (config.allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
//   exposedHeaders: ['Content-Range', 'X-Content-Range'],
//   maxAge: 86400,
// }));

// // ─── COOKIE PARSER (AVANT LES ROUTES) ──────────────────────────────

// app.use(cookieParser());

// // ─── SECURITY ──────────────────────────────────────────────────────────

// app.use(helmet({
//   crossOriginResourcePolicy: { policy: "cross-origin" },
//   contentSecurityPolicy: {
//     directives: {
//       defaultSrc: ["'self'"],
//       imgSrc: ["'self'", "data:", "https:", "http:"],
//       scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
//       styleSrc: ["'self'", "'unsafe-inline'"],
//       connectSrc: ["'self'"],
//     },
//   },
// }));

// app.use(compression());
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // ─── RATE LIMITING ─────────────────────────────────────────────────────

// if (config.nodeEnv === 'production') {
//   app.use('/api', limiter);
// }

// // ─── LOGGING ──────────────────────────────────────────────────────────

// app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
// app.use(logger);

// // ─── HEALTH CHECK ────────────────────────────────────────────────────

// app.get('/health', (req, res) => {
//   res.json({
//     status: 'ok',
//     service: 'surya-client-api',
//     timestamp: new Date().toISOString(),
//     environment: config.nodeEnv,
//   });
// });

// app.get('/api/health', (req, res) => {
//   res.json({
//     status: 'ok',
//     service: 'surya-client-api',
//     timestamp: new Date().toISOString(),
//   });
// });

// // ─── ROUTES ────────────────────────────────────────────────────────────

// app.use('/api/events', eventsRouter);
// app.use('/api/comments', commentsRouter);
// app.use('/api/pricing', pricingRouter); // ✅ Route pricing
// app.use('/api/contact-settings', contactRouter);
// app.use('/api/community', communityRouter);
// app.use('/api/messages', messagesRouter);
// app.use('/api/team', teamRouter);
// app.use('/api/gallery', galleryRouter);
// app.use('/api/news', newsRouter);
// app.use('/api/solutions', solutionsRouter); // ✅ Route solutions

// // ─── 404 HANDLER ──────────────────────────────────────────────────────

// app.use((req, res) => {
//   res.status(404).json({
//     success: false,
//     message: 'Route not found',
//     path: req.path,
//   });
// });

// // ─── ERROR HANDLER ────────────────────────────────────────────────────

// app.use(errorHandler);

// // ─── START SERVER ────────────────────────────────────────────────────

// app.listen(PORT, () => {
//   console.log(`🚀 Client API Server running on port ${PORT}`);
//   console.log(`📱 Client URL: http://localhost:${PORT}`);
//   console.log(`🌍 Environment: ${config.nodeEnv}`);
//   console.log(`📋 Routes enregistrées:`);
//   console.log(`   ✅ GET  /api/team`);
//   console.log(`   ✅ GET  /api/team/founders`);
//   console.log(`   ✅ GET  /api/team/role/:role`);
//   console.log(`   ✅ GET  /api/team/:id`);
//   console.log(`   ✅ GET  /api/pricing`);
//   console.log(`   ✅ GET  /api/pricing/stats`);
//   console.log(`   ✅ GET  /api/solutions/public`);
//   console.log(`   ✅ POST /api/community/join`);
//   console.log(`   ✅ POST /api/community/login`);
//   console.log(`   ✅ GET  /api/community/verify-email/:token`);
//   console.log(`   ✅ POST /api/community/resend-verification`);
// });

// export default app;