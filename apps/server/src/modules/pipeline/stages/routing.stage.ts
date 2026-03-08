import type { PipelineStage, StageContext, StageResult } from '../pipeline.types.js';

// Service registry — maps URL patterns to backend services
const SERVICE_REGISTRY: Array<{
  pattern: RegExp;
  service: string;
  port: number;
}> = [
  { pattern: /\/api\/users/i, service: 'user-service', port: 3001 },
  { pattern: /\/api\/orders/i, service: 'order-service', port: 3002 },
  { pattern: /\/api\/products/i, service: 'product-service', port: 3003 },
];

export const routingStage: PipelineStage = {
  id: 'routing',

  async execute(context: StageContext): Promise<StageResult> {
    await delay(400 + Math.random() * 300);

    // Find matching service
    const urlPath = new URL(context.url).pathname;
    const match = SERVICE_REGISTRY.find((r) => r.pattern.test(urlPath));

    if (!match) {
      // Check if the URL is reachable at all
      try {
        const urlObj = new URL(context.url);
        // For non-registry URLs, we just pass through
        return {
          passed: true,
          status: 'passed',
          metadata: {
            targetService: urlObj.hostname,
            port: Number(urlObj.port) || 443,
            directProxy: true,
          },
        };
      } catch {
        return {
          passed: false,
          status: 'failed',
          metadata: {
            reason: 'Invalid URL or service not found',
          },
          httpStatus: 503,
          errorMessage: 'Service Unavailable',
        };
      }
    }

    return {
      passed: true,
      status: 'passed',
      metadata: {
        targetService: match.service,
        port: match.port,
      },
    };
  },
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
