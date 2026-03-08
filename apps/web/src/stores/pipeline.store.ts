import { create } from 'zustand';
import type {
  PipelineStageId,
  PipelineStageStatus,
  PipelineStageEvent,
  PipelineTrace,
} from '@apiviz/shared';
import { PIPELINE_STAGE_IDS } from '@apiviz/shared';

export interface StageState {
  id: PipelineStageId;
  status: PipelineStageStatus;
  metadata: Record<string, unknown>;
}

interface PipelineState {
  requestId: string | null;
  stages: Record<PipelineStageId, StageState>;
  trace: PipelineTrace | null;
  isRunning: boolean;
  statusMessage: string;
  statusLabel: string; // 'pass' | 'fail' | 'blocked' | 'checking' | 'ok'
  finalHttpStatus: number | null;

  startPipeline: (requestId: string) => void;
  updateStage: (event: PipelineStageEvent) => void;
  completePipeline: (trace: PipelineTrace) => void;
  failPipeline: (error: string) => void;
  reset: () => void;
}

function createInitialStages(): Record<PipelineStageId, StageState> {
  const stages = {} as Record<PipelineStageId, StageState>;
  for (const id of PIPELINE_STAGE_IDS) {
    stages[id] = { id, status: 'idle', metadata: {} };
  }
  return stages;
}

function deriveStatusMessage(stages: Record<PipelineStageId, StageState>): {
  message: string;
  label: string;
} {
  // Check for failures first
  if (stages.auth.status === 'failed') {
    return { message: '401 Unauthorized', label: 'blocked' };
  }
  if (stages.rateLimit.status === 'failed') {
    const meta = stages.rateLimit.metadata;
    return {
      message: `Rate limit exceeded (${meta.current ?? '?'}/${meta.limit ?? '?'})`,
      label: 'blocked',
    };
  }
  if (stages.routing.status === 'failed') {
    return { message: 'service unreachable', label: 'fail' };
  }

  // Check for checking states
  if (stages.auth.status === 'checking') {
    return { message: 'checking token', label: 'checking' };
  }
  if (stages.rateLimit.status === 'checking') {
    const meta = stages.rateLimit.metadata;
    return {
      message: `checking rate limit`,
      label: 'checking',
    };
  }
  if (stages.routing.status === 'checking') {
    const meta = stages.routing.metadata;
    const service = meta.targetService as string | undefined;
    return {
      message: service ? `→ ${service}` : 'routing request',
      label: 'checking',
    };
  }
  if (stages.transform.status === 'checking') {
    return { message: 'transforming response', label: 'checking' };
  }

  // Check for passed states
  if (stages.rateLimit.status === 'passed' && stages.routing.status === 'idle') {
    const meta = stages.rateLimit.metadata;
    return {
      message: `within limit ✓\n${meta.current ?? '?'}/${meta.limit ?? '?'} req/min`,
      label: 'pass',
    };
  }
  if (stages.routing.status === 'passed') {
    const meta = stages.routing.metadata;
    const service = meta.targetService as string | undefined;
    if (service) {
      return { message: `→ ${service}`, label: 'pass' };
    }
  }
  if (stages.transform.status === 'passed') {
    return { message: 'response ready', label: 'ok' };
  }

  return { message: '', label: '' };
}

export const usePipelineStore = create<PipelineState>((set, get) => ({
  requestId: null,
  stages: createInitialStages(),
  trace: null,
  isRunning: false,
  statusMessage: '',
  statusLabel: '',
  finalHttpStatus: null,

  startPipeline: (requestId) =>
    set({
      requestId,
      stages: createInitialStages(),
      trace: null,
      isRunning: true,
      statusMessage: '',
      statusLabel: '',
      finalHttpStatus: null,
    }),

  updateStage: (event) => {
    const state = get();
    const updatedStages = {
      ...state.stages,
      [event.stage]: {
        id: event.stage,
        status: event.status,
        metadata: event.metadata,
      },
    };
    const { message, label } = deriveStatusMessage(updatedStages);
    set({
      stages: updatedStages,
      statusMessage: message,
      statusLabel: label,
    });
  },

  completePipeline: (trace) =>
    set({
      trace,
      isRunning: false,
      finalHttpStatus: trace.finalStatus,
    }),

  failPipeline: (error) =>
    set({
      isRunning: false,
      statusMessage: error,
      statusLabel: 'fail',
    }),

  reset: () =>
    set({
      requestId: null,
      stages: createInitialStages(),
      trace: null,
      isRunning: false,
      statusMessage: '',
      statusLabel: '',
      finalHttpStatus: null,
    }),
}));
