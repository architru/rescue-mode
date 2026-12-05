import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatMessage } from '../types';
import { buildBoundedHistory, requestAssistantReply } from '../services/chatApi';

const STORAGE_KEY = 'rescue_mode_chat_v1';
const CONV_ID_KEY = 'rescue_mode_conv_id_v1';

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function useChat(options?: {
  saveLocally?: boolean;
  onSpeechOutput?: (text: string) => void;
}) {
  const saveLocally = options?.saveLocally ?? true;
  const onSpeechOutputRef = useRef(options?.onSpeechOutput);
  onSpeechOutputRef.current = options?.onSpeechOutput;

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window === 'undefined' || !saveLocally) return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [conversationId, setConversationId] = useState<string | undefined>(() => {
    if (typeof window === 'undefined' || !saveLocally) return undefined;
    return window.localStorage.getItem(CONV_ID_KEY) || undefined;
  });

  const [isSending, setIsSending] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const activeRequestCounterRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (saveLocally) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      if (conversationId) {
        window.localStorage.setItem(CONV_ID_KEY, conversationId);
      }
    }
  }, [messages, conversationId, saveLocally]);

  const cancelActiveRequest = useCallback(() => {
    activeRequestCounterRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsSending(false);
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    return () => cancelActiveRequest();
  }, [cancelActiveRequest]);

  const sendMessage = useCallback(
    async (rawText: string, existingUserMsgId?: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      cancelActiveRequest();
      setErrorMessage(null);

      const reqToken = ++activeRequestCounterRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const userMsgId = existingUserMsgId || createId('usr');
      const assistantMsgId = createId('ai');

      if (!existingUserMsgId) {
        const userMsg: ChatMessage = {
          id: userMsgId,
          role: 'user',
          content: trimmed,
          timestamp: formatTime(),
          status: 'sent',
        };
        setMessages((prev) => [...prev, userMsg]);
      } else {
        setMessages((prev) =>
          prev.map((m) => (m.id === existingUserMsgId ? { ...m, status: 'sent' } : m))
        );
      }

      const placeholderAssistant: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: formatTime(),
        status: 'streaming',
      };

      setMessages((prev) => [...prev, placeholderAssistant]);
      setIsSending(true);
      setIsStreaming(true);

      const historySnapshot = buildBoundedHistory(messages, assistantMsgId);

      try {
        let streamedText = '';
        const result = await requestAssistantReply({
          conversationId,
          message: trimmed,
          history: historySnapshot,
          signal: controller.signal,
          onStreamDelta: (delta, meta) => {
            if (activeRequestCounterRef.current !== reqToken) return;
            streamedText += delta;
            if (meta?.conversationId) {
              setConversationId(meta.conversationId);
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: m.content + delta,
                      status: 'streaming',
                      requestId: meta?.requestId || m.requestId,
                    }
                  : m
              )
            );
          },
        });

        if (activeRequestCounterRef.current !== reqToken) return;

        const finalContent = result.content || streamedText;
        if (result.conversationId) {
          setConversationId(result.conversationId);
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: finalContent,
                  status: 'sent',
                  requestId: result.requestId || m.requestId,
                }
              : m
          )
        );
        setIsSending(false);
        setIsStreaming(false);

        if (finalContent.trim()) {
          onSpeechOutputRef.current?.(finalContent);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || activeRequestCounterRef.current !== reqToken) {
          setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId || m.content.trim().length > 0));
          return;
        }

        const friendlyError =
          err?.message && !err.message.includes('Failed to fetch')
            ? err.message
            : 'Unable to reach the RESCUE MODE backend. Please check that the server is running and VITE_API_BASE_URL is configured.';

        setErrorMessage(friendlyError);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: m.content.trim() ? m.content : friendlyError,
                  status: 'error',
                }
              : m
          )
        );
        setIsSending(false);
        setIsStreaming(false);
      }
    },
    [cancelActiveRequest, conversationId, messages]
  );

  const retryMessage = useCallback(
    async (assistantMessageId: string) => {
      const idx = messages.findIndex((m) => m.id === assistantMessageId);
      if (idx === -1) return;

      let precedingUser: ChatMessage | undefined;
      for (let i = idx - 1; i >= 0; i--) {
        if (messages[i].role === 'user') {
          precedingUser = messages[i];
          break;
        }
      }

      if (!precedingUser) return;

      setMessages((prev) => prev.filter((m) => m.id !== assistantMessageId));
      await sendMessage(precedingUser.content, precedingUser.id);
    },
    [messages, sendMessage]
  );

  const clearConversation = useCallback(() => {
    cancelActiveRequest();
    setMessages([]);
    setConversationId(undefined);
    setErrorMessage(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(CONV_ID_KEY);
    }
  }, [cancelActiveRequest]);

  return {
    messages,
    conversationId,
    isSending,
    isStreaming,
    errorMessage,
    sendMessage,
    retryMessage,
    clearConversation,
    cancelActiveRequest,
  };
}
