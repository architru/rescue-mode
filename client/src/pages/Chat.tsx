import React from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatWindow } from '../components/Chat/ChatWindow';
import { ChatInput } from '../components/Chat/ChatInput';

export const ChatPage: React.FC = () => {
  const { chat, voice } = useApp();
  const isBusy = chat.isSending || chat.isStreaming;

  const status = voice.isListening
    ? { label: 'Listening', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300', dot: 'bg-rose-500' }
    : isBusy
      ? { label: 'Responding', tone: 'bg-[#EAF8F7] text-[#167F75] dark:bg-[#183B3A] dark:text-[#8BE0D5]', dot: 'bg-[#35B7AA] animate-pulse' }
      : { label: 'Ready to chat', tone: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', dot: 'bg-emerald-500' };

  const handleMicToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100dvh-5rem)] md:h-screen max-w-4xl w-full mx-auto">
      <header className="sticky top-0 z-10 px-4 sm:px-6 py-3.5 border-b border-[#E5ECEF] dark:border-slate-800 bg-white/90 dark:bg-[#1F2937]/90 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-[#202832] dark:text-[#F9FAFB]">AI Chat</h1>
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5] truncate">
              {chat.conversationId ? `Session: ${chat.conversationId.slice(0, 12)}...` : 'A private space for your questions and ideas'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] sm:text-xs font-medium ${status.tone}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
            {chat.messages.length > 0 && (
              <button
                type="button"
                onClick={chat.clearConversation}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-medium text-[#75818D] dark:text-[#AAB6C5] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {chat.errorMessage && (
        <div
          role="alert"
          aria-live="assertive"
          className="mx-4 sm:mx-6 mt-3 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
        >
          <p className="font-semibold mb-0.5">We couldn't complete that message</p>
          <p>{chat.errorMessage}</p>
        </div>
      )}

      {voice.isListening && (
        <div className="mx-4 sm:mx-6 mt-2 px-4 py-2.5 rounded-xl bg-[#BDECE6]/50 dark:bg-[#273548] text-xs text-[#202832] dark:text-[#F9FAFB]" aria-live="polite">
          <span className="font-semibold">Listening:</span> {voice.transcript || 'Speak now...'}
        </div>
      )}

      <ChatWindow
        messages={chat.messages}
        isSending={chat.isSending}
        isStreaming={chat.isStreaming}
        onSelectPrompt={(prompt) => chat.sendMessage(prompt)}
        onRetryMessage={(id) => chat.retryMessage(id)}
        onSpeakMessage={(text) => voice.speakResponse(text, true)}
      />

      <div className="px-3 sm:px-6 pb-3 pt-1">
        <ChatInput
          onSend={(text) => chat.sendMessage(text)}
          onStop={chat.cancelActiveRequest}
          isBusy={isBusy}
          onMicClick={handleMicToggle}
          isListening={voice.isListening}
        />
        <p className="mt-2 text-center text-[10px] sm:text-[11px] text-[#75818D] dark:text-[#AAB6C5]">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
};
