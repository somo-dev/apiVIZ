import { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '@apiviz/shared';
import { requestConfigSchema } from '@apiviz/shared';
import { executeWithPipeline } from '../modules/pipeline/pipeline.service.js';
import { logger } from '../lib/logger.js';
import { config } from '../lib/config.js';

export type AppSocketServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function createSocketServer(httpServer: HttpServer): AppSocketServer {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: config.CORS_ORIGIN,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info({ socketId: socket.id }, 'Client connected');

    socket.on('request:execute', async (data) => {
      const { requestId, config: reqConfig } = data;

      try {
        const validated = requestConfigSchema.parse(reqConfig);
        const { trace, response } = await executeWithPipeline(socket, requestId, validated);

        if (response) {
          socket.emit('pipeline:complete', { trace, response });
        } else {
          socket.emit('pipeline:error', {
            requestId,
            error: trace.errorMessage ?? 'Pipeline failed',
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        logger.error({ err, requestId }, 'Request execution failed');
        socket.emit('pipeline:error', { requestId, error: message });
      }
    });

    socket.on('request:cancel', (data) => {
      logger.info({ requestId: data.requestId }, 'Request cancel requested');
    });

    socket.on('disconnect', () => {
      logger.info({ socketId: socket.id }, 'Client disconnected');
    });
  });

  return io;
}
