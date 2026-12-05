import React, { useState } from 'react';
import { Activity, Shield, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { checkHealth, getApiBaseUrl } from '../services/api';
import { SupportedLanguage, ThemeMode, VoiceStyle } from '../types';

export const SettingsPage: React.FC = () => {
  const {
    themeMode,
    setThemeMode,
    privacy,
    updatePrivacy,
    deleteAllLocalData,
    chat,
    voice,
  } = useApp();

  const [healthStatus, setHealthStatus] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleCheckHealth = async () => {
    setCheckingHealth(true);
    setHealthStatus(null);
    try {
      const res = await checkHealth();
      setHealthStatus(`Backend reachable (${getApiBaseUrl()}) — status: ${res.status || 'ok'}`);
    } catch (err: any) {
      setHealthStatus(err?.message || 'Unable to reach backend health endpoint.');
    } finally {
      setCheckingHealth(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202832] dark:text-[#F9FAFB]">Settings &amp; Privacy</h1>
        <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
          Customize appearance, voice playback, backend connectivity, and local data.
        </p>
      </header>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setThemeMode(mode)}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold capitalize transition ${
                themeMode === mode
                  ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950'
                  : 'bg-[#EAF8F7] dark:bg-[#273548] text-[#202832] dark:text-[#F9FAFB]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </section>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          <Volume2 className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Voice &amp; Language</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-lang" className="block text-xs font-semibold mb-1.5">
              Language
            </label>
            <select
              id="settings-lang"
              value={voice.prefs.language}
              onChange={(e) => voice.updatePrefs({ language: e.target.value as SupportedLanguage })}
              className="w-full px-3 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600"
            >
              <option value="en-US">English</option>
              <option value="hi-IN">Hindi</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-style" className="block text-xs font-semibold mb-1.5">
              Voice Style
            </label>
            <select
              id="settings-style"
              value={voice.prefs.voiceStyle}
              onChange={(e) => voice.updatePrefs({ voiceStyle: e.target.value as VoiceStyle })}
              className="w-full px-3 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600"
            >
              <option value="Soft and Calm">Soft and Calm</option>
              <option value="Friendly and Conversational">Friendly and Conversational</option>
              <option value="Clear and Neutral">Clear and Neutral</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-voice-uri" className="block text-xs font-semibold mb-1.5">
              Available Device Voice
            </label>
            <select
              id="settings-voice-uri"
              value={voice.prefs.voiceURI}
              onChange={(e) => voice.updatePrefs({ voiceURI: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-sm border border-[#E5ECEF] dark:border-slate-600"
            >
              <option value="">Default for selected language</option>
              {voice.availableVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="settings-rate" className="block text-xs font-semibold mb-1.5">
              Speech Speed: {voice.prefs.rate.toFixed(2)}x
            </label>
            <input
              id="settings-rate"
              type="range"
              min="0.6"
              max="1.4"
              step="0.05"
              value={voice.prefs.rate}
              onChange={(e) => voice.updatePrefs({ rate: parseFloat(e.target.value) })}
              className="w-full accent-[#35B7AA]"
            />
          </div>

          <div>
            <label htmlFor="settings-volume" className="block text-xs font-semibold mb-1.5">
              Voice Volume: {Math.round(voice.prefs.volume * 100)}%
            </label>
            <input
              id="settings-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voice.prefs.volume}
              onChange={(e) => voice.updatePrefs({ volume: parseFloat(e.target.value) })}
              className="w-full accent-[#35B7AA]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => voice.previewVoice()}
              className="px-4 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] hover:bg-[#BDECE6] text-xs sm:text-sm font-semibold transition"
            >
              Preview Voice
            </button>
          </div>
        </div>

        <label className="flex items-center justify-between pt-2 border-t border-[#E5ECEF] dark:border-slate-800 cursor-pointer">
          <span className="text-sm font-medium">Automatic speech playback for AI responses</span>
          <input
            type="checkbox"
            checked={voice.prefs.autoPlaySpeech}
            onChange={(e) => voice.updatePrefs({ autoPlaySpeech: e.target.checked })}
            className="w-4 h-4 accent-[#35B7AA]"
          />
        </label>
      </section>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          <Activity className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Backend Connection</span>
        </div>
        <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
          Configured URL: <code className="font-mono">{getApiBaseUrl()}</code>
        </p>
        <button
          type="button"
          onClick={handleCheckHealth}
          disabled={checkingHealth}
          className="px-4 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-xs sm:text-sm font-semibold"
        >
          {checkingHealth ? 'Checking...' : 'Test /api/health'}
        </button>
        {healthStatus && (
          <p className="text-xs font-medium text-[#202832] dark:text-[#F9FAFB]">{healthStatus}</p>
        )}
      </section>

      <section className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          <Shield className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Privacy &amp; Data Handling</span>
        </div>

        <p className="text-xs text-[#75818D] dark:text-[#AAB6C5] leading-relaxed">
          Messages you send are transmitted to your configured RESCUE MODE backend to generate AI responses.
          Trusted contacts are stored locally in browser storage and are not automatically sent to the server.
          No storage or transmission can guarantee absolute confidentiality.
        </p>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium">Save chat conversation in local browser storage</span>
          <input
            type="checkbox"
            checked={privacy.saveChatLocally}
            onChange={(e) => updatePrivacy({ saveChatLocally: e.target.checked })}
            className="w-4 h-4 accent-[#35B7AA]"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm font-medium">Send mood check-ins to backend (/api/mood)</span>
          <input
            type="checkbox"
            checked={privacy.shareMoodWithBackend}
            onChange={(e) => updatePrivacy({ shareMoodWithBackend: e.target.checked })}
            className="w-4 h-4 accent-[#35B7AA]"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E5ECEF] dark:border-slate-800">
          <button
            type="button"
            onClick={chat.clearConversation}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-xs sm:text-sm font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Conversation</span>
          </button>

          <button
            type="button"
            onClick={deleteAllLocalData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Locally Saved Data</span>
          </button>
        </div>
      </section>

      <section className="p-5 rounded-2xl bg-white/80 dark:bg-[#1F2937]/80 border border-[#E5ECEF] dark:border-slate-700 space-y-1.5">
        <h2 className="text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">About RESCUE MODE</h2>
        <p className="text-xs text-[#75818D] dark:text-[#AAB6C5] leading-relaxed">
          RESCUE MODE is a supportive AI assistant and wellness interface. It is not a medical device,
          therapist, or emergency dispatch service.
        </p>
      </section>
    </div>
  );
};
