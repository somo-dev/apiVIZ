import { eq, desc } from 'drizzle-orm';
import { db } from '../../db/connection.js';
import { requestHistory } from '../../db/schema.js';
import { NotFoundError } from '../../utils/errors.js';

export async function getHistory(workspaceId: string, limit = 50, offset = 0) {
  return db
    .select()
    .from(requestHistory)
    .where(eq(requestHistory.workspaceId, workspaceId))
    .orderBy(desc(requestHistory.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getHistoryEntry(id: string) {
  const [entry] = await db.select().from(requestHistory).where(eq(requestHistory.id, id));
  if (!entry) throw new NotFoundError('History entry');
  return entry;
}
