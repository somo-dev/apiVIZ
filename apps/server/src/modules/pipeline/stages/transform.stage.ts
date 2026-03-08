import type { PipelineStage, StageContext, StageResult } from '../pipeline.types.js';

export const transformStage: PipelineStage = {
  id: 'transform',

  async execute(_context: StageContext): Promise<StageResult> {
    await delay(150 + Math.random() * 100);

    return {
      passed: true,
      status: 'passed',
      metadata: {
        transformations: ['parseBody', 'extractHeaders', 'computeTiming'],
      },
    };
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
