import { Router } from 'express';
import type { RequestHandler } from 'express';

export function authRoutes(handlers: {
  register: RequestHandler[];
  login: RequestHandler[];
  me: RequestHandler;
  logout: RequestHandler[];
  forgotPassword: RequestHandler[];
  resetPassword: RequestHandler[];
}, limiter: RequestHandler) {
  const router = Router();
  router.post('/auth/register', limiter, ...handlers.register);
  router.post('/auth/login', limiter, ...handlers.login);
  router.get('/auth/me', handlers.me);
  router.post('/auth/logout', ...handlers.logout);
  router.post('/auth/forgot-password', limiter, ...handlers.forgotPassword);
  router.post('/auth/reset-password', limiter, ...handlers.resetPassword);
  return router;
}
