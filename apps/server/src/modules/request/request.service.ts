import { type RequestConfig, requestConfigSchema, type ExecutionResponse } from '@apiviz/shared';
import { executeRequest } from './proxy/proxy.executor.js';
import { db } from '../../db/connection.js';
import { requestHistory } from '../../db/schema.js';

export async function executeAndRecord(
  config: RequestConfig,
  meta: { workspaceId: string; userId?: string; requestId?: string },
): Promise<ExecutionResponse> {
  const validated = requestConfigSchema.parse(config);
  const response = await executeRequest(validated);

  // Store in history (fire-and-forget, don't block response)
  db.insert(requestHistory)
    .values({
      workspaceId: meta.workspaceId,
      userId: meta.userId,
      requestId: meta.requestId,
      method: validated.method,
      url: validated.url,
      requestHeaders: validated.headers,
      requestBody:
        validated.body.type === 'json' || validated.body.type === 'raw'
          ? validated.body.content
          : undefined,
      responseStatus: response.status,
      responseHeaders: response.headers,
      responseBody: response.body.length <= 5 * 1024 * 1024 ? response.body : '[truncated]',
      responseSize: response.size,
      timing: response.timing,
    })
    .catch(() => {
      // History storage failure shouldn't break the request
    });

  return response;
}
