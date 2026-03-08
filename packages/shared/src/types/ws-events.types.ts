import type { PipelineStageEvent, PipelineTrace } from '../schemas/pipeline.schema.js';
import type { RequestConfig } from '../schemas/request.schema.js';
import type { ExecutionResponse } from './api.types.js';

export interface ClientToServerEvents {
  'request:execute': (data: {
    requestId: string;
    config: RequestConfig;
    environmentId?: string;
  }) => void;
  'request:cancel': (data: { requestId: string }) => void;
}

export interface ServerToClientEvents {
  'pipeline:stage': (event: PipelineStageEvent) => void;
  'pipeline:complete': (data: {
    trace: PipelineTrace;
    response: ExecutionResponse;
  }) => void;
  'pipeline:error': (data: { requestId: string; error: string }) => void;
}
