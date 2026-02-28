import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { rateLimitMiddleware } from './middleware/rate-limit.middleware.js';
import healthRoutes from './routes/health.routes.js';
import evaluateRoutes from './routes/evaluate.routes.js';
import historyRoutes from './routes/history.routes.js';
import usageRoutes from './routes/usage.routes.js';
import authRoutes from './routes/auth.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import { logger } from './utils/logger.js';

const app = express();

// CORS
const corsOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
app.use(cors({ origin: corsOrigins, credentials: true }));

// Rate limiting
app.use(rateLimitMiddleware);

// Body parsing — JSON for most routes (Stripe webhook gets raw body separately)
app.use((req, res, next) => {
  if (req.path === '/api/stripe/webhook') {
    return next();
  }
  express.json({ limit: '5mb' })(req, res, next);
});

// Routes
app.use('/api', healthRoutes);
app.use('/api', evaluateRoutes);
app.use('/api', historyRoutes);
app.use('/api', usageRoutes);
app.use('/api', authRoutes);
app.use('/api', subscriptionRoutes);

// Error handler
app.use(errorHandler);

const port = parseInt(env.PORT, 10);
app.listen(port, () => {
  logger.info(`Picasso API running on port ${port}`);
});

export default app;
