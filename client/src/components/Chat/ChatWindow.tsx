import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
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
    <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-5">
      <div className="w-full max-w-3xl mx-auto space-y-4">
        {messages.length === 0 ? (
          <div className="min-h-full flex flex-col items-center justify-center text-center py-10 sm:py-14 px-3 space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#BDECE6] via-[#EAF8F7] to-[#F9A8D4] dark:from-[#245B57] dark:via-[#273548] dark:to-[#563B55] flex items-center justify-center shadow-sm">
              <Sparkles className="w-7 h-7 text-[#238F84] dark:text-[#8BE0D5]" />
            </div>
            <div className="space-y-2 max-w-lg">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35A99D] dark:text-[#72D6CA]">
                Your space to explore
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202832] dark:text-[#F9FAFB]">
                What would you like to talk about?
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#75818D] dark:text-[#AAB6C5]">
                Ask a question, learn something new, brainstorm an idea, or take a moment to sort through your thoughts.
              </p>
            </div>
            <div className="w-full max-w-xl space-y-3">
              <p className="text-xs font-medium text-[#75818D] dark:text-[#AAB6C5]">A few ways to get started</p>
              <SuggestedPrompts onSelect={onSelectPrompt} disabled={isSending} />
            </div>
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
    </div>
  );
};
