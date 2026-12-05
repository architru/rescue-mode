import { Router } from 'express';
import { RequestHandler } from 'express';
export const healthRoutes = (h: RequestHandler) => Router().get('/health', h);
