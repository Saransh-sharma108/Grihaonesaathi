import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import config from './config/env.js';
import apiRoutes from './routes/index.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { propertyImageDirectory } from './services/propertyImageService.js';

export function createApp() {
  const app = express();
  const allowedOrigins = new Set([config.corsOrigin, config.frontendUrl]);
  if (config.nodeEnv !== 'production') {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://127.0.0.1:5173');
  }

  // 1. Security Headers with Helmet
  app.use(
    helmet({
      contentSecurityPolicy: false, // Allows flexible integration for embedded maps and images
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use('/uploads/property-images', express.static(propertyImageDirectory, {
    dotfiles: 'deny',
    index: false,
    immutable: true,
    maxAge: '1y',
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }));

  // 2. CORS Configuration
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.has(origin)) return callback(null, true);
        return callback(new Error('Origin is not allowed by CORS.'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // 3. Body Parsing & Cookies
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // 4. Rate Limiting
  app.use(globalLimiter);

  // 5. Health Check at root
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', uptime: process.uptime() });
  });

  // 6. Mount Versioned API Routes (/api/v1)
  app.use(`/api/${config.apiVersion}`, apiRoutes);

  // 7. Centralized Error Handler
  app.use(errorHandler);

  return app;
}

export default createApp;

