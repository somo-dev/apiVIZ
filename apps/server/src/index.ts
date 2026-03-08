import { createServer } from 'node:http';
import { createApp } from './app.js';
import { createSocketServer } from './websocket/ws.gateway.js';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { redis } from './lib/redis.js';

async function main() {
  // Connect to Redis
  await redis.connect();

  const app = createApp();
  const httpServer = createServer(app);
  createSocketServer(httpServer);

  httpServer.listen(config.PORT, () => {
    logger.info({ port: config.PORT, env: config.NODE_ENV }, 'APIViz server started');
  });

  // Graceful shutdown
  const shutdown = async () => {
    logger.info('Shutting down...');
    httpServer.close();
    await redis.quit();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  logger.error({ err }, 'Failed to start server');
  process.exit(1);
});
