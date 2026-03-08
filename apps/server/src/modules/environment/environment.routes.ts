import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import * as controller from './environment.controller.js';

export const environmentRoutes = Router();

environmentRoutes.get('/', asyncHandler(controller.list));
environmentRoutes.get('/:id', asyncHandler(controller.get));
environmentRoutes.post('/', asyncHandler(controller.create));
environmentRoutes.put('/:id', asyncHandler(controller.update));
environmentRoutes.delete('/:id', asyncHandler(controller.remove));
