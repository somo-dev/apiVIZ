import { request as undiciRequest } from 'undici';
import type { RequestConfig, ExecutionResponse, RequestTiming } from '@apiviz/shared';
import { logger } from '../../../lib/logger.js';

function buildUrl(config: RequestConfig): string {
  const url = new URL(config.url);
  for (const param of config.queryParams) {
    if (param.enabled) {
      url.searchParams.append(param.key, param.value);
    }
  }
  return url.toString();
}

function buildHeaders(config: RequestConfig): Record<string, string> {
  const headers: Record<string, string> = {};

  for (const header of config.headers) {
    if (header.enabled) {
      headers[header.key] = header.value;
    }
  }

  // Apply auth
  switch (config.auth.type) {
    case 'bearer':
      headers['Authorization'] = `Bearer ${config.auth.token}`;
      break;
    case 'basic': {
      const encoded = Buffer.from(`${config.auth.username}:${config.auth.password}`).toString(
        'base64',
      );
      headers['Authorization'] = `Basic ${encoded}`;
      break;
    }
    case 'apiKey':
      if (config.auth.addTo === 'header') {
        headers[config.auth.key] = config.auth.value;
      }
      break;
  }

  // Set content-type for body
  if (config.body.type === 'json') {
    headers['Content-Type'] ??= 'application/json';
  } else if (config.body.type === 'form') {
    headers['Content-Type'] ??= 'application/x-www-form-urlencoded';
  } else if (config.body.type === 'raw' && config.body.contentType) {
    headers['Content-Type'] ??= config.body.contentType;
  }

  return headers;
}

function buildBody(config: RequestConfig): string | undefined {
  switch (config.body.type) {
    case 'none':
      return undefined;
    case 'json':
    case 'raw':
      return config.body.content;
    case 'form': {
      const params = new URLSearchParams();
      for (const field of config.body.fields) {
        if (field.enabled) {
          params.append(field.key, field.value);
        }
      }
      return params.toString();
    }
  }
}

export async function executeRequest(config: RequestConfig): Promise<ExecutionResponse> {
  const url = buildUrl(config);
  const headers = buildHeaders(config);
  const body = buildBody(config);

  logger.debug({ method: config.method, url }, 'Executing proxy request');

  const startTime = performance.now();

  const response = await undiciRequest(url, {
    method: config.method,
    headers,
    body,
    signal: AbortSignal.timeout(config.timeout),
  });

  const responseBody = await response.body.text();
  const endTime = performance.now();
  const totalMs = Math.round(endTime - startTime);

  const responseHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(response.headers)) {
    if (value) {
      responseHeaders[key] = Array.isArray(value) ? value.join(', ') : value;
    }
  }

  const timing: RequestTiming = {
    dns: 0,
    tcp: 0,
    tls: 0,
    ttfb: totalMs,
    download: 0,
    total: totalMs,
  };

  return {
    status: response.statusCode,
    statusText: `${response.statusCode}`,
    headers: responseHeaders,
    body: responseBody,
    size: Buffer.byteLength(responseBody, 'utf8'),
    timing,
  };
}
