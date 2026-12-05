import { RequestHandler, Router } from 'express';
import { validateBody } from '../middleware/validateRequest.js';
import { moodSchema } from '../schemas/mood.schema.js';
export const moodRoutes = (h: RequestHandler) => Router().post('/mood', validateBody(moodSchema), h);
