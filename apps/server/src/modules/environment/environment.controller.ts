import type { Request, Response } from 'express';
import { createEnvironmentSchema } from '@apiviz/shared';
import * as environmentService from './environment.service.js';

export async function list(req: Request, res: Response) {
  const workspaceId = String(req.query.workspaceId);
  const data = await environmentService.getEnvironments(workspaceId);
  res.json({ data });
}

export async function get(req: Request, res: Response) {
  const data = await environmentService.getEnvironment(String(req.params.id));
  res.json({ data });
}

export async function create(req: Request, res: Response) {
  const workspaceId = String(req.body.workspaceId);
  const input = createEnvironmentSchema.parse(req.body);
  const data = await environmentService.createEnvironment(workspaceId, input);
  res.status(201).json({ data });
}

export async function update(req: Request, res: Response) {
  const input = createEnvironmentSchema.partial().parse(req.body);
  const data = await environmentService.updateEnvironment(String(req.params.id), input);
  res.json({ data });
}

export async function remove(req: Request, res: Response) {
  await environmentService.deleteEnvironment(String(req.params.id));
  res.status(204).end();
}
