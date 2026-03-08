import type { Request, Response } from 'express';
import * as historyService from './history.service.js';

export async function list(req: Request, res: Response) {
  const workspaceId = String(req.query.workspaceId);
  const limit = Number(req.query.limit) || 50;
  const offset = Number(req.query.offset) || 0;
  const data = await historyService.getHistory(workspaceId, limit, offset);
  res.json({ data });
}

export async function get(req: Request, res: Response) {
  const data = await historyService.getHistoryEntry(String(req.params.id));
  res.json({ data });
}
