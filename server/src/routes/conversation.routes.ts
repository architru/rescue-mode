import { RequestHandler, Router } from 'express';
export const conversationRoutes = (list: RequestHandler, del: RequestHandler) =>
  Router().get('/conversations', list).delete('/conversations/:id', del);
