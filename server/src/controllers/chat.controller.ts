import { Request, RequestHandler, Response } from 'express';
import { Env } from '../config/env.js';
import { AIService } from '../services/ai/ai.service.js';
import { ConversationService } from '../services/conversation/conversation.service.js';
import { EmergencyService } from '../services/emergency/emergency.service.js';
import { SafetyService } from '../services/safety/safety.service.js';
import { ChatRequest } from '../schemas/chat.schema.js';
import { AppError } from '../utils/errors.js';
import { Logger } from '../utils/logger.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { writeSse } from '../utils/sse.js';

export interface ChatDeps {
  env: Env;
  ai: AIService;
  conversations: ConversationService;
  safety: SafetyService;
  emergency: EmergencyService;
  logger: Logger;
}

function prepare(deps: ChatDeps, body: ChatRequest) {
  const conversationId = deps.conversations.resolveId(body.conversationId);
  const turns = deps.conversations.buildContext(body.history, body.message, {
    maxMessages: deps.env.MAX_HISTORY_MESSAGES,
    maxChars: deps.env.MAX_CONTEXT_CHARS,
  });
  const safetyLevel = deps.safety.assess(body.message, body.history);
  const safety =
    safetyLevel === 'none'
      ? undefined
      : { level: safetyLevel, notice: deps.safety.notice(safetyLevel), emergency: deps.emergency.getInfo(body.country) };
  return { conversationId, turns, safetyLevel, safety };
}

function cancelOnDisconnect(res: Response): AbortController {
  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
  });
  return controller;
}

export function createChatController(deps: ChatDeps): { chat: RequestHandler; stream: RequestHandler } {
  const chat = asyncHandler(async (req: Request, res: Response) => {
    const { conversationId, turns, safetyLevel, safety } = prepare(deps, req.body);
    deps.ai.assertConfigured();
    const controller = cancelOnDisconnect(res);
    const out = await deps.ai.chat({ messages: turns, safetyLevel, signal: controller.signal });
    deps.logger.info({ requestId: req.id, route: 'chat', safetyLevel, ...out.usage }, 'chat completed');
    res.json({
      conversationId,
      message: { role: 'assistant', content: out.text },
      requestId: req.id,
      ...(safety ? { safety } : {}),
    });
  });

  const stream = asyncHandler(async (req: Request, res: Response) => {
    const { conversationId, turns, safetyLevel, safety } = prepare(deps, req.body);
    deps.ai.assertConfigured(); // fail with a normal JSON error before streaming starts

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const controller = cancelOnDisconnect(res);
    const heartbeat = setInterval(() => {
      if (!res.writableEnded) res.write(': ping\n\n');
    }, 15000);
    let finished = false;

    writeSse(res, 'start', { type: 'start', conversationId, requestId: req.id, ...(safety ? { safety } : {}) });
    try {
      for await (const text of deps.ai.chatStream({ messages: turns, safetyLevel, signal: controller.signal })) {
        writeSse(res, 'delta', { type: 'delta', text });
      }
      if (!finished) {
        finished = true;
        writeSse(res, 'complete', { type: 'complete', conversationId, requestId: req.id });
      }
    } catch (err) {
      const e = err instanceof AppError ? err : new AppError('AI_PROVIDER_ERROR', 'The assistant is temporarily unavailable.', 502);
      if (e.code !== 'CLIENT_CANCELLED' && !finished) {
        finished = true;
        deps.logger.warn({ requestId: req.id, code: e.code }, 'stream failed');
        // "Stream error" prefix keeps the current React stream parser from treating this as plain text.
        writeSse(res, 'error', { type: 'error', code: e.code, message: `Stream error: ${e.message}`, requestId: req.id });
      }
    } finally {
      clearInterval(heartbeat);
      if (!res.writableEnded) res.end();
    }
  });

  return { chat, stream };
}
