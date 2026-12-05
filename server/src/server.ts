import 'dotenv/config';
import { createApp } from './app.js';
import { EnvError, loadEnv } from './config/env.js';
import { GeminiProvider } from './services/ai/gemini.provider.js';
import { createLogger } from './utils/logger.js';

function main() {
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
  const app = createApp({ env, aiProvider: provider });
  const server = app.listen(env.PORT, () => logger.info({ port: env.PORT, provider: provider ? env.AI_PROVIDER : null, aiConfigured: Boolean(provider) }, 'Rescue Mode server listening'));
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
