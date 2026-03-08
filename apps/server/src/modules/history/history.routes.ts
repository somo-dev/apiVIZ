import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import * as controller from './history.controller.js';

export const historyRoutes = Router();

historyRoutes.get('/', asyncHandler(controller.list));
historyRoutes.get('/:id', asyncHandler(controller.get));
