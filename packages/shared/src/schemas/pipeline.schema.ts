import { z } from 'zod';
import { PIPELINE_STAGE_IDS, PIPELINE_STAGE_STATUSES } from '../constants/pipeline-stages.js';

export const pipelineStageEventSchema = z.object({
  requestId: z.string().uuid(),
  stage: z.enum(PIPELINE_STAGE_IDS),
  status: z.enum(PIPELINE_STAGE_STATUSES),
  timestamp: z.number(),
  metadata: z.record(z.unknown()).default({}),
});

export type PipelineStageEvent = z.infer<typeof pipelineStageEventSchema>;

export const pipelineTraceSchema = z.object({
  requestId: z.string().uuid(),
  stages: z.array(pipelineStageEventSchema),
  finalStatus: z.number().int(),
  errorMessage: z.string().optional(),
  duration: z.number(),
});

export type PipelineTrace = z.infer<typeof pipelineTraceSchema>;
