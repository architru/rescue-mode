import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { randomUUID } from 'crypto';
import type { Pool } from 'pg';
import { Env } from './config/env.js';
import { createChatController } from './controllers/chat.controller.js';
import { authController } from './controllers/auth.controller.js';
import { deleteConversation, listConversations } from './controllers/conversation.controller.js';
import { emergencyController } from './controllers/emergency.controller.js';
import { healthController } from './controllers/health.controller.js';
import { moodController } from './controllers/mood.controller.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createLimiters } from './middleware/rateLimiter.js';
import { authRoutes } from './routes/auth.routes.js';
import { chatRoutes } from './routes/chat.routes.js';
import { conversationRoutes } from './routes/conversation.routes.js';
import { healthRoutes } from './routes/health.routes.js';
import { miscRoutes } from './routes/misc.routes.js';
import { moodRoutes } from './routes/mood.routes.js';
import { AIService } from './services/ai/ai.service.js';
import { AIProvider } from './services/ai/provider.interface.js';
import { ConversationService } from './services/conversation/conversation.service.js';
import { EmergencyService } from './services/emergency/emergency.service.js';
import { MoodService } from './services/mood/mood.service.js';
import { SafetyService } from './services/safety/safety.service.js';
import { createLogger } from './utils/logger.js';
import './types/index.js';

export interface AppDeps {
  env: Env;
  aiProvider: AIProvider | null;
  authPool?: Pool | null;
}

export function createApp({ env, aiProvider, authPool = null }: AppDeps): Express {
  const logger = createLogger(env.LOG_LEVEL);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);

  const safety = new SafetyService();
  const ai = new AIService(aiProvider, { timeoutMs: env.AI_TIMEOUT_MS, maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS, temperature: env.AI_TEMPERATURE }, safety);
  const conversations = new ConversationService();
  const emergency = EmergencyService.fromEnv(env.EMERGENCY_INFO_JSON);
  const limiters = createLimiters(env);

  app.use((req, res, next) => {
    req.id = randomUUID();
    res.setHeader('X-Request-Id', req.id);
    const start = Date.now();
    res.on('finish', () => logger.info({ requestId: req.id, method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - start }, 'request'));
    next();
  });
  app.use(helmet());
  const allowed = env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)), credentials: true, methods: ['GET', 'POST', 'DELETE', 'OPTIONS'] }));
  app.use(express.json({ limit: '100kb' }));

  app.use(healthRoutes(healthController(ai)));

  const api = express.Router();
  api.use(healthRoutes(healthController(ai)));
  api.use(limiters.general);
  api.use(authRoutes(authController(authPool, env), limiters.auth));
  api.use(chatRoutes(createChatController({ env, ai, conversations, safety, emergency, logger }), limiters.chat));
  api.use(moodRoutes(moodController(new MoodService())));
  api.use(conversationRoutes(listConversations(conversations), deleteConversation(conversations)));
  api.use(miscRoutes(emergencyController(emergency)));
  app.use('/api', api);

  app.use(notFoundHandler);
  app.use(errorHandler(logger, env.NODE_ENV === 'production'));
  return app;
}
