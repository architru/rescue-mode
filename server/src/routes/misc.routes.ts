import { RequestHandler, Router } from 'express';
import { AppError } from '../utils/errors.js';

export function miscRoutes(emergency: RequestHandler) {
  const r = Router();
  r.get('/emergency', emergency);
  // Reserved for a future real-time voice provider. Browser voice needs no backend.
  r.post('/voice/session', () => {
    throw new AppError('NOT_CONFIGURED', 'Real-time voice is not configured. Browser speech recognition and synthesis run in the app and use /api/chat.', 501);
  });
  return r;
}
