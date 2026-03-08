import type { PipelineStageId, PipelineStageStatus } from '@apiviz/shared';

export interface StageResult {
  passed: boolean;
  status: PipelineStageStatus;
  metadata: Record<string, unknown>;
  httpStatus?: number;
  errorMessage?: string;
}

export interface StageContext {
  method: string;
  url: string;
  headers: Record<string, string>;
  hasAuth: boolean;
  authType: string;
}

export interface PipelineStage {
  id: PipelineStageId;
  execute(context: StageContext): Promise<StageResult>;
}
