import { RequestHandler, Router } from 'express';
import { validateBody } from '../middleware/validateRequest';
import { moodSchema } from '../schemas/mood.schema';
export const moodRoutes = (h: RequestHandler) => Router().post('/mood', validateBody(moodSchema), h);
