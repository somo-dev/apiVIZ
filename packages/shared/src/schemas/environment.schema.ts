import { z } from 'zod';

export const envVariableSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
  enabled: z.boolean().default(true),
  secret: z.boolean().default(false),
});

export type EnvVariable = z.infer<typeof envVariableSchema>;

export const createEnvironmentSchema = z.object({
  name: z.string().min(1).max(255),
  variables: z.array(envVariableSchema).default([]),
});

export type CreateEnvironment = z.infer<typeof createEnvironmentSchema>;

export const environmentSchema = createEnvironmentSchema.extend({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  isActive: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Environment = z.infer<typeof environmentSchema>;
