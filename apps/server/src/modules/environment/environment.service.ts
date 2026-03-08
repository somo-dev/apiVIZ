import { eq } from 'drizzle-orm';
import { db } from '../../db/connection.js';
import { environments } from '../../db/schema.js';
import { NotFoundError } from '../../utils/errors.js';
import type { CreateEnvironment } from '@apiviz/shared';

export async function getEnvironments(workspaceId: string) {
  return db.select().from(environments).where(eq(environments.workspaceId, workspaceId));
}

export async function getEnvironment(id: string) {
  const [env] = await db.select().from(environments).where(eq(environments.id, id));
  if (!env) throw new NotFoundError('Environment');
  return env;
}

export async function createEnvironment(workspaceId: string, data: CreateEnvironment) {
  const [env] = await db
    .insert(environments)
    .values({
      workspaceId,
      name: data.name,
      variables: data.variables,
    })
    .returning();
  return env;
}

export async function updateEnvironment(id: string, data: Partial<CreateEnvironment>) {
  const [env] = await db
    .update(environments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(environments.id, id))
    .returning();
  if (!env) throw new NotFoundError('Environment');
  return env;
}

export async function deleteEnvironment(id: string) {
  const [env] = await db.delete(environments).where(eq(environments.id, id)).returning();
  if (!env) throw new NotFoundError('Environment');
  return env;
}
