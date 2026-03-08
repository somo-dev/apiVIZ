import { eq } from 'drizzle-orm';
import { db } from '../../db/connection.js';
import { collections } from '../../db/schema.js';
import { NotFoundError } from '../../utils/errors.js';
import type { CreateCollection } from '@apiviz/shared';

export async function getCollections(workspaceId: string) {
  return db.select().from(collections).where(eq(collections.workspaceId, workspaceId));
}

export async function getCollection(id: string) {
  const [collection] = await db.select().from(collections).where(eq(collections.id, id));
  if (!collection) throw new NotFoundError('Collection');
  return collection;
}

export async function createCollection(workspaceId: string, data: CreateCollection) {
  const [collection] = await db
    .insert(collections)
    .values({
      workspaceId,
      name: data.name,
      description: data.description,
      parentId: data.parentId,
      authConfig: data.authConfig,
    })
    .returning();
  return collection;
}

export async function updateCollection(id: string, data: Partial<CreateCollection>) {
  const [collection] = await db
    .update(collections)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(collections.id, id))
    .returning();
  if (!collection) throw new NotFoundError('Collection');
  return collection;
}

export async function deleteCollection(id: string) {
  const [collection] = await db.delete(collections).where(eq(collections.id, id)).returning();
  if (!collection) throw new NotFoundError('Collection');
  return collection;
}
