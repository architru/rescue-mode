import React from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIOrb } from '../components/AIOrb/AIOrb';
import { VoiceWaveform } from '../components/Waveform/VoiceWaveform';
import { useAudioVisualizer } from '../hooks/useAudioVisualizer';
import { SupportedLanguage, VoiceMode } from '../types';

export const VoiceAssistantPage: React.FC = () => {
  const { assistantState, voice, chat } = useApp();
  const { levels } = useAudioVisualizer(assistantState);

  const handleModeChange = (mode: VoiceMode) => {
    voice.stopListening();
    voice.updatePrefs({ mode });
  };

  const handleStartVoice = () => {
    if (assistantState === 'SPEAKING') {
      voice.interruptAssistant();
    }
    voice.startListening();
  };

  const handleStopVoice = () => {
    voice.stopListening();
    voice.cancelSpeech();
    chat.cancelActiveRequest();
  };

  const latestAssistantReply = [...chat.messages].reverse().find((m) => m.role === 'assistant')?.content || '';

  return (
    <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#202832] dark:text-[#F9FAFB]">Voice Assistant</h1>
          <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
            Microphone only activates when you start a session. Interrupt anytime.
          </p>
        </div>

        <Link
          to="/chat"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 hover:border-[#35B7AA] transition"
        >
          <MessageSquare className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Switch to Text Chat</span>
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700">
        <button
          type="button"
          onClick={() => handleModeChange('push-to-talk')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition ${
            voice.prefs.mode === 'push-to-talk'
              ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950'
              : 'text-[#75818D] dark:text-[#AAB6C5]'
          }`}
        >
          Push to Talk
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('hands-free')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition ${
            voice.prefs.mode === 'hands-free'
              ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950'
              : 'text-[#75818D] dark:text-[#AAB6C5]'
          }`}
        >
          Hands-Free Mode
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-2 space-y-3">
        <AIOrb state={assistantState} size="lg" />
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700">
          <span
            className={`w-2 h-2 rounded-full ${
              voice.isListening
                ? 'bg-rose-500 animate-ping'
                : assistantState === 'SPEAKING'
                ? 'bg-[#35B7AA]'
                : assistantState === 'THINKING'
                ? 'bg-amber-400'
                : assistantState === 'ERROR'
                ? 'bg-red-500'
                : 'bg-slate-400'
            }`}
          />
          <span>
            {voice.isListening
              ? 'Microphone Active • Listening'
              : assistantState === 'SPEAKING'
              ? 'Speaking (Tap to interrupt)'
              : assistantState === 'THINKING'
              ? 'Thinking...'
              : assistantState === 'ERROR'
              ? 'Attention Needed'
              : 'Idle • Mic Off'}
          </span>
        </div>
      </div>

      <VoiceWaveform levels={levels} state={assistantState} />

      <div className="p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-2 min-h-[110px]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          Live Transcript &amp; Captions
        </p>
        {voice.transcript && (
          <p className="text-sm font-medium text-[#202832] dark:text-[#F9FAFB]">
            You: &ldquo;{voice.transcript}&rdquo;
          </p>
        )}
        {latestAssistantReply && (
          <p className="text-sm text-[#75818D] dark:text-[#AAB6C5] whitespace-pre-line">
            Assistant: {latestAssistantReply}
          </p>
        )}
        {!voice.transcript && !latestAssistantReply && (
          <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
            {voice.recognitionSupported
              ? 'Press Start Voice to begin speaking.'
              : 'Speech recognition is unavailable in this browser; use Text Chat or type in Settings/Chat.'}
          </p>
        )}
      </div>

      {(voice.voiceError || chat.errorMessage) && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
        >
          {voice.voiceError || chat.errorMessage}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!voice.isListening ? (
          <button
            type="button"
            onClick={handleStartVoice}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] text-white dark:text-slate-950 font-semibold shadow-soft transition"
          >
            <Mic className="w-5 h-5" />
            <span>{assistantState === 'SPEAKING' ? 'Interrupt & Speak' : 'Start Voice'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStopVoice}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-soft transition"
          >
            <MicOff className="w-5 h-5" />
            <span>Stop Voice</span>
          </button>
        )}

        {(assistantState === 'SPEAKING' || chat.isSending) && (
          <button
            type="button"
            onClick={voice.interruptAssistant}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>Stop Playback</span>
          </button>
        )}

        <button
          type="button"
          onClick={voice.toggleMute}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 text-sm font-medium"
        >
          {voice.isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
          <span>{voice.isMuted ? 'Unmute' : 'Mute'}</span>
        </button>

        <button
          type="button"
          onClick={voice.replayLastResponse}
          disabled={!voice.lastSpokenText}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 text-sm font-medium disabled:opacity-40"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Replay</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="voice-lang-select"
            className="block text-xs font-semibold text-[#75818D] dark:text-[#AAB6C5] mb-1.5"
          >
            Language
          </label>
          <select
            id="voice-lang-select"
            value={voice.prefs.language}
            onChange={(e) => voice.updatePrefs({ language: e.target.value as SupportedLanguage })}
            className="w-full px-3 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm font-medium border border-[#E5ECEF] dark:border-slate-600 focus:outline-none"
          >
            <option value="en-US">English (en-US)</option>
            <option value="hi-IN">Hindi (hi-IN)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="voice-device-select"
            className="block text-xs font-semibold text-[#75818D] dark:text-[#AAB6C5] mb-1.5"
          >
            Device Voice ({voice.availableVoices.length} detected)
          </label>
          <select
            id="voice-device-select"
            value={voice.prefs.voiceURI}
            onChange={(e) => voice.updatePrefs({ voiceURI: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm font-medium border border-[#E5ECEF] dark:border-slate-600 focus:outline-none"
          >
            <option value="">Default system voice for language</option>
            {voice.availableVoices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
