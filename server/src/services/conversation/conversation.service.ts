import { randomUUID } from 'crypto';
import { ChatTurn } from '../../types/index.js';
import { AppError } from '../../utils/errors.js';

const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const sanitize = (s: string): string => s.replace(CONTROL_CHARS, '').trim();

export interface ContextLimits {
  maxMessages: number;
  maxChars: number;
}

export class ConversationService {
  /** Server-side persistence is intentionally not implemented in v1. */
  readonly persistenceConfigured = false;

  resolveId(id?: string): string {
    return id && SAFE_ID.test(id) ? id : randomUUID();
  }

  /**
   * Builds the model context from client-provided history (user/assistant roles only)
   * plus the current message. Enforces message-count and character budgets.
   */
  buildContext(history: ChatTurn[], message: string, limits: ContextLimits): ChatTurn[] {
    const current = sanitize(message);
    let turns: ChatTurn[] = history
      .map((t) => ({ role: t.role, content: sanitize(t.content) }))
      .filter((t) => t.content.length > 0);

    // The client may already include the current message as the last history item.
    const last = turns[turns.length - 1];
    if (last && last.role === 'user' && last.content === current) turns.pop();

    turns = limits.maxMessages > 0 ? turns.slice(-limits.maxMessages) : [];

    let budget = limits.maxChars - current.length;
    const kept: ChatTurn[] = [];
    for (let i = turns.length - 1; i >= 0; i--) {
      budget -= turns[i].content.length;
      if (budget < 0) break;
      kept.unshift(turns[i]);
    }
    while (kept.length > 0 && kept[0].role === 'assistant') kept.shift();

    return [...kept, { role: 'user', content: current }];
  }

  list(): never {
    throw new AppError('NOT_CONFIGURED', 'Server-side conversation storage is not enabled. Conversations are kept on your device.', 501);
  }

  remove(_id: string): never {
    throw new AppError('NOT_CONFIGURED', 'Server-side conversation storage is not enabled. Nothing is stored on the server to delete.', 501);
  }
}
