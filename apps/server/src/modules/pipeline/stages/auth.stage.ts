import type { PipelineStage, StageContext, StageResult } from '../pipeline.types.js';

export const authStage: PipelineStage = {
  id: 'auth',

  async execute(context: StageContext): Promise<StageResult> {
    // Simulate auth check with realistic delay
    await delay(300 + Math.random() * 200);

    if (!context.hasAuth || context.authType === 'none') {
      return {
        passed: false,
        status: 'failed',
        metadata: {
          type: context.authType,
          tokenPresent: false,
          reason: 'No authorization header',
        },
        httpStatus: 401,
        errorMessage: '401 Unauthorized',
      };
    }

    return {
      passed: true,
      status: 'passed',
      metadata: {
        type: context.authType,
        tokenPresent: true,
      },
    };
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
