import { z } from 'zod';
import { HTTP_METHODS } from '../constants/http-methods.js';

export const keyValuePairSchema = z.object({
  key: z.string(),
  value: z.string(),
  enabled: z.boolean().default(true),
  description: z.string().optional(),
});

export type KeyValuePair = z.infer<typeof keyValuePairSchema>;

export const authConfigSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('none'),
  }),
  z.object({
    type: z.literal('bearer'),
    token: z.string(),
  }),
  z.object({
    type: z.literal('basic'),
    username: z.string(),
    password: z.string(),
  }),
  z.object({
    type: z.literal('apiKey'),
    key: z.string(),
    value: z.string(),
    addTo: z.enum(['header', 'query']),
  }),
]);

export type AuthConfig = z.infer<typeof authConfigSchema>;

export const requestBodySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({ type: z.literal('json'), content: z.string() }),
  z.object({ type: z.literal('raw'), content: z.string(), contentType: z.string().optional() }),
  z.object({ type: z.literal('form'), fields: z.array(keyValuePairSchema) }),
]);

export type RequestBody = z.infer<typeof requestBodySchema>;

export const requestConfigSchema = z.object({
  method: z.enum(HTTP_METHODS),
  url: z.string().min(1, 'URL is required'),
  headers: z.array(keyValuePairSchema).default([]),
  queryParams: z.array(keyValuePairSchema).default([]),
  body: requestBodySchema.default({ type: 'none' }),
  auth: authConfigSchema.default({ type: 'none' }),
  timeout: z.number().positive().default(30000),
});

export type RequestConfig = z.infer<typeof requestConfigSchema>;

export const savedRequestSchema = requestConfigSchema.extend({
  id: z.string().uuid(),
  collectionId: z.string().uuid(),
  name: z.string().min(1),
  preScript: z.string().optional(),
  postScript: z.string().optional(),
  sortOrder: z.number().int().default(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type SavedRequest = z.infer<typeof savedRequestSchema>;
