// Express app: middleware + routes. (Started by server.js; also importable
// in tests without opening a port.)
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import publicRoutes from './routes/public.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { sanitize } from './middleware/validate.js';
import { UPLOADS_DIR } from './services/storage.js';
import { errorHandler, notFound } from './middleware/error.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // correct client IPs behind Render/Railway proxies

  // Images are served to the frontend's origin, so allow cross-origin reads
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  app.use(
    cors({
      origin(origin, cb) {
        // Allow same-origin / server-to-server (no Origin header) and listed origins only
        if (!origin || env.CLIENT_URLS.includes(origin)) return cb(null, true);
        // Development: Vite moves to 5174, 5175... when 5173 is taken, so allow any local port
        if (!env.isProd && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '100kb' })); // body size limit
  app.use(cookieParser());
  app.use(sanitize); // strip $operators from every request body
  app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Uploaded files (local storage driver)
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', immutable: true, fallthrough: false }));

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
