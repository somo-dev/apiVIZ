import express from 'express';
import { corsMiddleware } from './middleware/cors.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';
import { healthRoutes } from './modules/health.routes.js';
import { requestRoutes } from './modules/request/request.routes.js';
import { collectionRoutes } from './modules/collection/collection.routes.js';
import { environmentRoutes } from './modules/environment/environment.routes.js';
import { historyRoutes } from './modules/history/history.routes.js';

export function createApp() {
  const app = express();

  // Global middleware
  app.use(corsMiddleware);
  app.use(express.json({ limit: '5mb' }));
  app.use(requestLogger);

  // Routes
  app.use('/api', healthRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/collections', collectionRoutes);
  app.use('/api/environments', environmentRoutes);
  app.use('/api/history', historyRoutes);

  // Error handling (must be last)
  app.use(errorHandler);

  return app;
}
