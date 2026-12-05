import pino, { Logger } from 'pino';

export type { Logger };

// Never log message content. Redaction is a second line of defence only.
export function createLogger(level: string = 'info'): Logger {
  return pino({
    level,
    redact: {
      paths: ['req.headers.authorization', 'apiKey', '*.apiKey', 'message', '*.message', 'content', '*.content', 'history', '*.history'],
      censor: '[redacted]',
    },
  });
}
