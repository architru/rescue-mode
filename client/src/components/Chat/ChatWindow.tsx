import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../../types';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { SuggestedPrompts } from './SuggestedPrompts';

interface ChatWindowProps {
  messages: ChatMessage[];
  isSending: boolean;
  isStreaming: boolean;
  onSelectPrompt: (prompt: string) => void;
  onRetryMessage: (id: string) => void;
  onSpeakMessage?: (text: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  isSending,
  isStreaming,
  onSelectPrompt,
  onRetryMessage,
  onSpeakMessage,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending, isStreaming]);

  const showTypingIndicator =
    isSending &&
    messages.length > 0 &&
    messages[messages.length - 1]?.role === 'assistant' &&
    !messages[messages.length - 1]?.content;

  return (
    <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-8 px-4 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#202832] dark:text-[#F9FAFB]">
              How can I support you today?
            </h2>
            <p className="text-sm text-[#75818D] dark:text-[#AAB6C5]">
              Ask anything new, talk through what is on your mind, brainstorm ideas, or explore a topic together.
            </p>
          </div>
          <SuggestedPrompts onSelect={onSelectPrompt} disabled={isSending} />
        </div>
      ) : (
        <>
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onRetry={onRetryMessage}
              onSpeak={onSpeakMessage}
            />
          ))}
          {showTypingIndicator && <TypingIndicator label={isStreaming ? 'Responding...' : 'Thinking...'} />}
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
};
