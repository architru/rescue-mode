import type { ChatRequestPayload, ChatResponsePayload, HealthResponse, MoodPayload, StreamEventData } from '../types';

const DEFAULT_BASE_URL = 'http://localhost:5000';

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!raw || !raw.trim()) return DEFAULT_BASE_URL;
  return raw.trim().replace(/\/+$/, '');
}

export class ApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function checkHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!res.ok) {
    throw new ApiError(`Backend health check failed (${res.status})`, res.status);
  }

  return res.json();
}

export async function sendChatMessage(
  payload: ChatRequestPayload,
  signal?: AbortSignal
): Promise<ChatResponsePayload> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    let errorMsg = `Chat request failed (${res.status})`;
    try {
      const errBody = await res.json();
      const detail = errBody?.error;
      if (typeof detail === 'string') errorMsg = detail;
      else if (detail?.message) errorMsg = String(detail.message);
      else if (errBody?.message) errorMsg = String(errBody.message);
    } catch {
      // ignore
    }
    throw new ApiError(errorMsg, res.status);
  }

  return res.json();
}

export async function streamChatMessage(
  payload: ChatRequestPayload,
  callbacks: {
    onDelta: (textDelta: string, meta?: { conversationId?: string; requestId?: string }) => void;
    onComplete?: (meta?: { conversationId?: string; requestId?: string }) => void;
    onError?: (err: Error) => void;
  },
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${getApiBaseUrl()}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream, application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    let message = `Streaming request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body?.error === 'string') message = body.error;
      else if (body?.error?.message) message = String(body.error.message);
      else if (body?.message) message = String(body.message);
    } catch { /* response may not be JSON */ }
    const error = new ApiError(message, res.status);
    callbacks.onError?.(error);
    throw error;
  }

  if (!res.body) {
    const fallback = await sendChatMessage(payload, signal);
    const meta = { conversationId: fallback.conversationId, requestId: fallback.requestId };
    if (fallback.message?.content) callbacks.onDelta(fallback.message.content, meta);
    callbacks.onComplete?.(meta);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let conversationId = payload.conversationId;
  let requestId: string | undefined;
  let completed = false;

  const processBlock = (block: string) => {
    let eventName = '';
    const dataLines: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (!line || line.startsWith(':')) continue;
      const colon = line.indexOf(':');
      const field = colon < 0 ? line : line.slice(0, colon);
      const value = colon < 0 ? '' : line.slice(colon + 1).replace(/^ /, '');
      if (field === 'event') eventName = value;
      if (field === 'data') dataLines.push(value);
    }
    if (!dataLines.length) return;
    const raw = dataLines.join('\n');
    if (raw === '[DONE]') { completed = true; return; }

    let parsed: StreamEventData | undefined;
    try { parsed = JSON.parse(raw) as StreamEventData; } catch { /* plain-text data is also supported */ }
    const eventType = eventName || parsed?.type || '';
    if (parsed?.conversationId) conversationId = parsed.conversationId;
    if (parsed?.requestId) requestId = parsed.requestId;
    const meta = { conversationId, requestId };

    if (eventType === 'error' || parsed?.type === 'error' || parsed?.error) {
      const errorValue = parsed?.error;
      const message = typeof errorValue === 'string' ? errorValue : (errorValue as any)?.message;
      throw new ApiError(message || parsed?.content || 'The streaming request failed.');
    }
    if (eventType === 'complete' || eventType === 'done' || parsed?.type === 'complete' || parsed?.type === 'done') {
      completed = true;
      return;
    }
    const chunk = parsed?.delta ?? parsed?.text ?? parsed?.content ?? (parsed ? '' : raw);
    if (chunk) callbacks.onDelta(chunk, meta);
  };

  try {
    while (!completed) {
      if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? '';
      for (const block of blocks) {
        processBlock(block);
        if (completed) break;
      }
    }
    if (!completed && buffer.trim()) processBlock(buffer);
    callbacks.onComplete?.({ conversationId, requestId });
  } catch (error) {
    const normalized = error instanceof Error ? error : new Error('Streaming request failed.');
    if (normalized.name !== 'AbortError') callbacks.onError?.(normalized);
    throw normalized;
  } finally {
    try { await reader.cancel(); } catch { /* stream may already be closed */ }
    try { reader.releaseLock(); } catch { /* ignore */ }
  }
}

export async function recordMood(
  payload: MoodPayload,
  signal?: AbortSignal
): Promise<{ ok?: boolean; id?: string }> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/mood`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    throw new ApiError(`Failed to log mood (${res.status})`, res.status);
  }

  return res.json().catch(() => ({ ok: true }));
}
