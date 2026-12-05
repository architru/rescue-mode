import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Square } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  isBusy?: boolean;
  onMicClick?: () => void;
  isListening?: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  onStop,
  isBusy = false,
  onMicClick,
  isListening = false,
  placeholder = 'Ask anything or share what is on your mind...',
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isBusy) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 p-2.5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft"
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label="Message input"
        className="flex-1 resize-none bg-transparent px-2.5 py-2 text-sm sm:text-[15px] text-[#202832] dark:text-[#F9FAFB] placeholder-[#75818D] dark:placeholder-[#AAB6C5] focus:outline-none max-h-36"
      />

      {onMicClick && (
        <button
          type="button"
          onClick={onMicClick}
          aria-label={isListening ? 'Stop microphone input' : 'Start voice input'}
          className={`p-2.5 rounded-xl transition-colors shrink-0 ${
            isListening
              ? 'bg-rose-500 text-white animate-pulse'
              : 'bg-[#EAF8F7] dark:bg-[#273548] text-[#202832] dark:text-[#F9FAFB] hover:bg-[#BDECE6] dark:hover:bg-slate-600'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      )}

      {isBusy && onStop ? (
        <button
          type="button"
          onClick={onStop}
          aria-label="Stop generating"
          className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition-colors shrink-0"
        >
          <Square className="w-5 h-5 fill-current" />
        </button>
      ) : (
        <button
          type="submit"
          disabled={!text.trim() || isBusy}
          aria-label="Send message"
          className="p-2.5 rounded-xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] dark:hover:bg-[#35b5a5] text-white dark:text-slate-950 transition-colors disabled:opacity-40 shrink-0"
        >
          <Send className="w-5 h-5" />
        </button>
      )}
    </form>
  );
};
