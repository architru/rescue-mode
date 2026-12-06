import 'dotenv/config';
import { Pool } from 'pg';
import { createApp } from './app.js';
import { ensureAuthSchema } from './controllers/auth.controller.js';
import { EnvError, loadEnv } from './config/env.js';
import { GeminiProvider } from './services/ai/gemini.provider.js';
import { createLogger } from './utils/logger.js';

async function main() {
  let env;
  try {
    env = loadEnv();
  } catch (err) {
    if (err instanceof EnvError) {
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
  const logger = createLogger(env.LOG_LEVEL);
  const provider = env.AI_API_KEY && env.AI_MODEL
    ? new GeminiProvider({ apiKey: env.AI_API_KEY, model: env.AI_MODEL })
    : null;
  const pool = env.DATABASE_URL
    ? new Pool({ connectionString: env.DATABASE_URL, ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined, max: 5 })
    : null;

  if (pool) {
    await ensureAuthSchema(pool);
    logger.info('PATHWAY account database schema is ready');
  } else {
    logger.warn('DATABASE_URL is not configured; PATHWAY account endpoints will return 503');
  }

  const app = createApp({ env, aiProvider: provider, authPool: pool });
  const server = app.listen(env.PORT, () => logger.info({ port: env.PORT, provider: provider ? env.AI_PROVIDER : null, aiConfigured: Boolean(provider), authConfigured: Boolean(pool) }, 'Rescue Mode server listening'));
  const shutdown = () => server.close(() => { void pool?.end().finally(() => process.exit(0)); if (!pool) process.exit(0); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

void main().catch((error) => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
