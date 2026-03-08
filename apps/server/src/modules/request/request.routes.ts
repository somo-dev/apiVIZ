import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import { executeRequestHandler } from './request.controller.js';

export const requestRoutes = Router();

requestRoutes.post('/execute', asyncHandler(executeRequestHandler));
