import type { Request, Response } from 'express';
import { requestConfigSchema } from '@apiviz/shared';
import { executeAndRecord } from './request.service.js';

export async function executeRequestHandler(req: Request, res: Response) {
  const config = requestConfigSchema.parse(req.body.config);
  const workspaceId = req.body.workspaceId as string;

  const response = await executeAndRecord(config, { workspaceId });

  res.json({ data: response });
}
