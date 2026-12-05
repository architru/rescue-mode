import { RequestHandler, Router } from 'express';
import { validateBody } from '../middleware/validateRequest.js';
import { chatRequestSchema } from '../schemas/chat.schema.js';

export function chatRoutes(h: { chat: RequestHandler; stream: RequestHandler }, chatLimiter: RequestHandler) {
  const r = Router();
  r.post('/chat', chatLimiter, validateBody(chatRequestSchema), h.chat);
  r.post('/chat/stream', chatLimiter, validateBody(chatRequestSchema), h.stream);
  return r;
}
