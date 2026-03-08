import type { Request, Response } from 'express';
import { createCollectionSchema } from '@apiviz/shared';
import * as collectionService from './collection.service.js';

export async function list(req: Request, res: Response) {
  const workspaceId = String(req.query.workspaceId);
  const data = await collectionService.getCollections(workspaceId);
  res.json({ data });
}

export async function get(req: Request, res: Response) {
  const data = await collectionService.getCollection(String(req.params.id));
  res.json({ data });
}

export async function create(req: Request, res: Response) {
  const workspaceId = String(req.body.workspaceId);
  const input = createCollectionSchema.parse(req.body);
  const data = await collectionService.createCollection(workspaceId, input);
  res.status(201).json({ data });
}

export async function update(req: Request, res: Response) {
  const input = createCollectionSchema.partial().parse(req.body);
  const data = await collectionService.updateCollection(String(req.params.id), input);
  res.json({ data });
}

export async function remove(req: Request, res: Response) {
  await collectionService.deleteCollection(String(req.params.id));
  res.status(204).end();
}
