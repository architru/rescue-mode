import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { randomUUID } from 'crypto';
import { Env } from './config/env';
import { createChatController } from './controllers/chat.controller';
import { deleteConversation, listConversations } from './controllers/conversation.controller';
import { emergencyController } from './controllers/emergency.controller';
import { healthController } from './controllers/health.controller';
import { moodController } from './controllers/mood.controller';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createLimiters } from './middleware/rateLimiter';
import { chatRoutes } from './routes/chat.routes';
import { conversationRoutes } from './routes/conversation.routes';
import { healthRoutes } from './routes/health.routes';
import { miscRoutes } from './routes/misc.routes';
import { moodRoutes } from './routes/mood.routes';
import { AIService } from './services/ai/ai.service';
import { AIProvider } from './services/ai/provider.interface';
import { ConversationService } from './services/conversation/conversation.service';
import { EmergencyService } from './services/emergency/emergency.service';
import { MoodService } from './services/mood/mood.service';
import { SafetyService } from './services/safety/safety.service';
import { createLogger } from './utils/logger';
import './types';

export interface AppDeps {
  env: Env;
  aiProvider: AIProvider | null;
}

export function createApp({ env, aiProvider }: AppDeps): Express {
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
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)), methods: ['GET', 'POST', 'DELETE', 'OPTIONS'] }));
  app.use(express.json({ limit: '100kb' }));

  const api = express.Router();
  api.use(healthRoutes(healthController(ai))); // health is not rate limited
  api.use(limiters.general);
  api.use(chatRoutes(createChatController({ env, ai, conversations, safety, emergency, logger }), limiters.chat));
  api.use(moodRoutes(moodController(new MoodService())));
  api.use(conversationRoutes(listConversations(conversations), deleteConversation(conversations)));
  api.use(miscRoutes(emergencyController(emergency)));
  app.use('/api', api);

  app.use(notFoundHandler);
  app.use(errorHandler(logger, env.NODE_ENV === 'production'));
  return app;
}
