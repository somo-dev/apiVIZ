import { z } from 'zod';
import { authConfigSchema } from './request.schema.js';

export const createCollectionSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  parentId: z.string().uuid().optional(),
  authConfig: authConfigSchema.optional(),
});

export type CreateCollection = z.infer<typeof createCollectionSchema>;

export const collectionSchema = createCollectionSchema.extend({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  sortOrder: z.number().int().default(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Collection = z.infer<typeof collectionSchema>;
