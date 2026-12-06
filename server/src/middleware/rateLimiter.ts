import rateLimit from 'express-rate-limit';
import { Env } from '../config/env.js';

function make(windowMs: number, max: number) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please slow down and try again shortly.', requestId: req.id },
      });
    },
  });
}

export function createLimiters(env: Env) {
  return {
    general: make(env.RATE_LIMIT_WINDOW_MS, env.RATE_LIMIT_MAX),
    chat: make(env.RATE_LIMIT_WINDOW_MS, env.CHAT_RATE_LIMIT_MAX),
    auth: make(env.RATE_LIMIT_WINDOW_MS, 8),
  };
}
