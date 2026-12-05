import React, { useState } from 'react';
import { Check, Copy, RotateCcw, Volume2 } from 'lucide-react';
import { ChatMessage } from '../../types';

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: (id: string) => void;
  onSpeak?: (text: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onRetry, onSpeak }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1 w-full`}
      role="article"
      aria-label={isUser ? 'Your message' : 'Rescue Mode response'}
    >
      <div
        className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words ${
          isUser
            ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 font-medium rounded-br-sm shadow-sm'
            : isError
            ? 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/60 rounded-bl-sm'
            : 'bg-white dark:bg-[#1F2937] text-[#202832] dark:text-[#F9FAFB] border border-[#E5ECEF] dark:border-slate-700 rounded-bl-sm shadow-soft'
        }`}
      >
        {message.content || (message.status === 'streaming' ? '...' : '')}
      </div>

      <div className="flex items-center gap-2 px-1 text-[11px] text-[#75818D] dark:text-[#AAB6C5]">
        <span>{message.timestamp}</span>
        {message.status === 'streaming' && <span>• Streaming</span>}

        {!isUser && message.content && !isError && (
          <>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 hover:text-[#202832] dark:hover:text-white transition-colors"
              aria-label="Copy response"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            {onSpeak && (
              <button
                type="button"
                onClick={() => onSpeak(message.content)}
                className="inline-flex items-center gap-1 hover:text-[#202832] dark:hover:text-white transition-colors"
                aria-label="Listen to response"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
            )}
          </>
        )}

        {!isUser && isError && onRetry && (
          <button
            type="button"
            onClick={() => onRetry(message.id)}
            className="inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400 hover:underline"
            aria-label="Retry failed message"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </div>
  );
};
