import { RequestHandler } from 'express';
import { AIService } from '../services/ai/ai.service';

export const healthController =
  (ai: AIService): RequestHandler =>
  (_req, res) => {
    res.json({ status: 'ok', aiConfigured: ai.isConfigured() });
  };
