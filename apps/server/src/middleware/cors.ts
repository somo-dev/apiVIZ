import cors from 'cors';
import { config } from '../lib/config.js';

export const corsMiddleware = cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
});
