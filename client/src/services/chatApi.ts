import type { ChatMessage, ChatRequestPayload } from '../types';
import { ApiError, sendChatMessage, streamChatMessage } from './api';

const MAX_HISTORY_MESSAGES = 12;

export function buildBoundedHistory(
  messages: ChatMessage[],
  excludeMessageId?: string
): Array<{ role: 'user' | 'assistant'; content: string }> {
  const filtered = messages.filter(
    (m) =>
      m.id !== excludeMessageId &&
      (m.role === 'user' || m.role === 'assistant') &&
      m.content.trim().length > 0 &&
      m.status !== 'error'
  );
  return filtered.slice(-MAX_HISTORY_MESSAGES).map((m) => ({
    role: m.role,
    content: m.content,
  }));
}

export async function requestAssistantReply(params: {
  conversationId?: string;
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  onStreamDelta?: (delta: string, meta?: { conversationId?: string; requestId?: string }) => void;
  signal?: AbortSignal;
}): Promise<{ content: string; conversationId?: string; requestId?: string }> {
  const payload: ChatRequestPayload = {
    conversationId: params.conversationId,
    message: params.message,
    history: params.history,
  };

  if (params.onStreamDelta) {
    let accumulated = '';
    let finalConversationId = params.conversationId;
    let finalRequestId: string | undefined;

    try {
      await streamChatMessage(
        payload,
        {
          onDelta: (delta, meta) => {
            accumulated += delta;
            if (meta?.conversationId) finalConversationId = meta.conversationId;
            if (meta?.requestId) finalRequestId = meta.requestId;
            params.onStreamDelta?.(delta, meta);
          },
          onComplete: (meta) => {
            if (meta?.conversationId) finalConversationId = meta.conversationId;
            if (meta?.requestId) finalRequestId = meta.requestId;
          },
        },
        params.signal
      );

      return {
        content: accumulated,
        conversationId: finalConversationId,
        requestId: finalRequestId,
      };
    } catch (streamErr) {
      if ((streamErr as Error)?.name === 'AbortError') throw streamErr;
      // Fall back only when the backend explicitly does not expose streaming.
      if (!(streamErr instanceof ApiError) || ![404, 501].includes(streamErr.status ?? 0)) {
        throw streamErr;
      }
      const fallback = await sendChatMessage(payload, params.signal);
      const replyText = fallback.message?.content ?? '';
      if (replyText) params.onStreamDelta(replyText, {
        conversationId: fallback.conversationId,
        requestId: fallback.requestId,
      });
      return { content: replyText, conversationId: fallback.conversationId, requestId: fallback.requestId };
    }
  }

  const res = await sendChatMessage(payload, params.signal);
  return {
    content: res.message?.content ?? '',
    conversationId: res.conversationId,
    requestId: res.requestId,
  };
}
