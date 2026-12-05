import React from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatWindow } from '../components/Chat/ChatWindow';
import { ChatInput } from '../components/Chat/ChatInput';

export const ChatPage: React.FC = () => {
  const { chat, voice } = useApp();

  const handleMicToggle = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-5rem)] md:h-screen max-w-4xl w-full mx-auto">
      <header className="px-4 sm:px-6 py-3.5 border-b border-[#E5ECEF] dark:border-slate-800 bg-white/80 dark:bg-[#1F2937]/80 backdrop-blur-md flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#202832] dark:text-[#F9FAFB]">AI Chat</h1>
          <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
            {chat.conversationId ? `Session: ${chat.conversationId.slice(0, 12)}...` : 'New conversation'}
          </p>
        </div>

        {chat.messages.length > 0 && (
          <button
            type="button"
            onClick={chat.clearConversation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#75818D] dark:text-[#AAB6C5] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </header>

      {chat.errorMessage && (
        <div
          role="alert"
          className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
        >
          {chat.errorMessage}
        </div>
      )}

      {voice.isListening && (
        <div className="mx-4 sm:mx-6 mt-2 px-4 py-2 rounded-xl bg-[#BDECE6]/50 dark:bg-[#273548] text-xs text-[#202832] dark:text-[#F9FAFB]">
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
          isBusy={chat.isSending || chat.isStreaming}
          onMicClick={handleMicToggle}
          isListening={voice.isListening}
        />
      </div>
    </div>
  );
};
