import type { Socket } from 'socket.io';
import type {
  ServerToClientEvents,
  RequestConfig,
  PipelineStageEvent,
  PipelineTrace,
  ExecutionResponse,
} from '@apiviz/shared';
import { createPipelineEmitter } from './pipeline.emitter.js';
import { authStage } from './stages/auth.stage.js';
import { rateLimitStage } from './stages/rate-limit.stage.js';
import { routingStage } from './stages/routing.stage.js';
import { transformStage } from './stages/transform.stage.js';
import { executeRequest } from '../request/proxy/proxy.executor.js';
import type { StageContext } from './pipeline.types.js';
import { logger } from '../../lib/logger.js';

type AppSocket = Socket<Record<string, never>, ServerToClientEvents>;

const stages = [authStage, rateLimitStage, routingStage, transformStage];

export async function executeWithPipeline(
  socket: AppSocket,
  requestId: string,
  config: RequestConfig,
): Promise<{ trace: PipelineTrace; response: ExecutionResponse | null }> {
  const emitter = createPipelineEmitter(socket, requestId);
  const stageEvents: PipelineStageEvent[] = [];
  const startTime = Date.now();

  // Build stage context from request config
  const context: StageContext = {
    method: config.method,
    url: config.url,
    headers: Object.fromEntries(
      config.headers.filter((h) => h.enabled).map((h) => [h.key, h.value]),
    ),
    hasAuth: config.auth.type !== 'none',
    authType: config.auth.type,
  };

  // Run each stage sequentially
  for (const stage of stages) {
    // Emit "checking" state
    emitter.emitStage(stage.id, 'checking');
    stageEvents.push({
      requestId,
      stage: stage.id,
      status: 'checking',
      timestamp: Date.now(),
      metadata: {},
    });

    try {
      const result = await stage.execute(context);

      // Emit final state for this stage
      emitter.emitStage(stage.id, result.status, result.metadata);
      stageEvents.push({
        requestId,
        stage: stage.id,
        status: result.status,
        timestamp: Date.now(),
        metadata: result.metadata,
      });

      // If stage failed, abort the pipeline
      if (!result.passed) {
        const trace: PipelineTrace = {
          requestId,
          stages: stageEvents,
          finalStatus: result.httpStatus ?? 500,
          errorMessage: result.errorMessage,
          duration: Date.now() - startTime,
        };

        return {
          trace,
          response: {
            status: result.httpStatus ?? 500,
            statusText: result.errorMessage ?? 'Pipeline Failed',
            headers: {},
            body: JSON.stringify({
              error: {
                code: `PIPELINE_${stage.id.toUpperCase()}_FAILED`,
                message: result.errorMessage ?? `${stage.id} stage failed`,
                stage: stage.id,
                metadata: result.metadata,
              },
            }),
            size: 0,
            timing: { dns: 0, tcp: 0, tls: 0, ttfb: 0, download: 0, total: Date.now() - startTime },
          },
        };
      }
    } catch (err) {
      logger.error({ err, stage: stage.id, requestId }, 'Pipeline stage threw an exception');

      emitter.emitStage(stage.id, 'failed', {
        error: err instanceof Error ? err.message : 'Unknown error',
      });

      const trace: PipelineTrace = {
        requestId,
        stages: stageEvents,
        finalStatus: 500,
        errorMessage: err instanceof Error ? err.message : 'Unknown error',
        duration: Date.now() - startTime,
      };

      return { trace, response: null };
    }
  }

  // All stages passed — execute the actual request
  let response: ExecutionResponse;
  try {
    response = await executeRequest(config);
  } catch (err) {
    logger.error({ err, requestId }, 'Proxy execution failed after pipeline');

    const trace: PipelineTrace = {
      requestId,
      stages: stageEvents,
      finalStatus: 503,
      errorMessage: err instanceof Error ? err.message : 'Request failed',
      duration: Date.now() - startTime,
    };

    return {
      trace,
      response: {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {},
        body: JSON.stringify({
          error: {
            code: 'PROXY_ERROR',
            message: err instanceof Error ? err.message : 'Request failed',
          },
        }),
        size: 0,
        timing: { dns: 0, tcp: 0, tls: 0, ttfb: 0, download: 0, total: Date.now() - startTime },
      },
    };
  }

  const trace: PipelineTrace = {
    requestId,
    stages: stageEvents,
    finalStatus: response.status,
    duration: Date.now() - startTime,
  };

  return { trace, response };
}
