import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import * as controller from './collection.controller.js';

export const collectionRoutes = Router();

collectionRoutes.get('/', asyncHandler(controller.list));
collectionRoutes.get('/:id', asyncHandler(controller.get));
collectionRoutes.post('/', asyncHandler(controller.create));
collectionRoutes.put('/:id', asyncHandler(controller.update));
collectionRoutes.delete('/:id', asyncHandler(controller.remove));
