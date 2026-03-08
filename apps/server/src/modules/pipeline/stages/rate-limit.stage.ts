import type { PipelineStage, StageContext, StageResult } from '../pipeline.types.js';

// Simple in-memory rate tracking (per-URL, resets every minute)
const requestCounts = new Map<string, { count: number; windowStart: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 100;

export const rateLimitStage: PipelineStage = {
  id: 'rateLimit',

  async execute(context: StageContext): Promise<StageResult> {
    await delay(200 + Math.random() * 150);

    const now = Date.now();
    const key = context.url;
    let entry = requestCounts.get(key);

    if (!entry || now - entry.windowStart > WINDOW_MS) {
      entry = { count: 0, windowStart: now };
    }

    entry.count++;
    requestCounts.set(key, entry);

    if (entry.count > MAX_REQUESTS) {
      return {
        passed: false,
        status: 'failed',
        metadata: {
          current: entry.count,
          limit: MAX_REQUESTS,
          window: '1min',
          retryAfter: Math.ceil((entry.windowStart + WINDOW_MS - now) / 1000),
        },
        httpStatus: 429,
        errorMessage: 'Rate limit exceeded',
      };
    }

    return {
      passed: true,
      status: 'passed',
      metadata: {
        current: entry.count,
        limit: MAX_REQUESTS,
        window: '1min',
      },
    };
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
