export const PIPELINE_STAGE_IDS = ['auth', 'rateLimit', 'routing', 'transform'] as const;
export type PipelineStageId = (typeof PIPELINE_STAGE_IDS)[number];

export const PIPELINE_STAGE_LABELS: Record<PipelineStageId, string> = {
  auth: 'Auth',
  rateLimit: 'Rate Limit',
  routing: 'Routing',
  transform: 'Transform',
};

export const PIPELINE_STAGE_STATUSES = ['idle', 'checking', 'passed', 'failed', 'skipped'] as const;
export type PipelineStageStatus = (typeof PIPELINE_STAGE_STATUSES)[number];
