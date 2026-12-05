import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CloudRain,
  Compass,
  HeartHandshake,
  HelpCircle,
  MessageSquare,
  Smile,
  Sparkles,
  Sun,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoodId } from '../types';
import { recordMood } from '../services/api';

interface MoodOption {
  id: MoodId;
  supportMessage: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'happy',
    supportMessage: "It's wonderful to hear you're feeling good today. Want to share what went well or explore something new?",
    icon: Sun,
  },
  {
    id: 'calm',
    supportMessage: 'A steady, calm moment is a great place to be. We can chat, reflect, or keep things easy.',
    icon: Smile,
  },
  {
    id: 'stressed',
    supportMessage: "Feeling stressed is heavy. We can break things down step by step or take a brief pause in Calm Space.",
    icon: Waves,
  },
  {
    id: 'sad',
    supportMessage: "I'm here with you. You don't have to carry it all at once—talk it through or take a gentle break.",
    icon: CloudRain,
  },
  {
    id: 'confused',
    supportMessage: 'Sorting through mixed thoughts takes time. We can untangle ideas together at your pace.',
    icon: Compass,
  },
  {
    id: 'overwhelmed',
    supportMessage: 'When everything feels like too much at once, one small step is enough. Let’s keep things simple.',
    icon: Sparkles,
  },
  {
    id: 'unsure',
    supportMessage: "Not knowing exactly how you feel is completely okay. We can explore it together or skip ahead.",
    icon: HelpCircle,
  },
];

export const MoodCheckinPage: React.FC = () => {
  const { selectedMood, setSelectedMood, moodNote, setMoodNote, privacy, chat } = useApp();
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSelectMood = async (mood: MoodId) => {
    setSelectedMood(mood);
    setStatusNotice(null);

    if (privacy.shareMoodWithBackend) {
      try {
        await recordMood({
          mood,
        });
        setStatusNotice('Shared with backend per your privacy setting.');
      } catch {
        setStatusNotice('Saved locally; backend mood endpoint could not be reached.');
      }
    }
  };

  const activeOption = MOOD_OPTIONS.find((m) => m.id === selectedMood);

  const handleTalkAboutIt = async () => {
    const prompt = selectedMood
      ? `I checked in feeling "${selectedMood === 'unsure' ? 'not sure' : selectedMood}" today${moodNote.trim() ? ` (${moodNote.trim()})` : ''}. Can we talk about it?`
      : 'I want to talk about how I am feeling today.';
    navigate('/chat');
    await chat.sendMessage(prompt);
  };

  const handleSkip = () => {
    setSelectedMood(null);
    setMoodNote('');
    navigate('/');
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202832] dark:text-[#F9FAFB]">
          How are you feeling today?
        </h1>
        <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
          Optional reflection check-in. No scores, no labels, and no pressure.
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {MOOD_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedMood === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelectMood(option.id)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border text-center transition-all ${
                isSelected
                  ? 'bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 border-transparent shadow-soft scale-[1.02]'
                  : 'bg-white dark:bg-[#1F2937] text-[#202832] dark:text-[#F9FAFB] border-[#E5ECEF] dark:border-slate-700 hover:border-[#35B7AA]'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-sm font-semibold">{option.id === 'unsure' ? 'Not sure' : option.id.charAt(0).toUpperCase() + option.id.slice(1)}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mood-note" className="block text-xs font-semibold text-[#75818D] dark:text-[#AAB6C5]">
          Optional note (kept in memory unless you choose to talk about it)
        </label>
        <input
          id="mood-note"
          type="text"
          value={moodNote}
          onChange={(e) => setMoodNote(e.target.value)}
          placeholder="Anything specific on your mind?"
          className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 text-sm focus:outline-none focus:border-[#35B7AA]"
        />
      </div>

      {activeOption && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#BDECE6] dark:border-slate-700 shadow-soft space-y-2">
          <p className="text-sm font-semibold text-[#35B7AA] dark:text-[#42C8B7]">{activeOption.id === 'unsure' ? 'Not sure' : activeOption.id.charAt(0).toUpperCase() + activeOption.id.slice(1)}</p>
          <p className="text-sm sm:text-base text-[#202832] dark:text-[#F9FAFB] leading-relaxed">
            {activeOption.supportMessage}
          </p>
          {statusNotice && (
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">{statusNotice}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handleTalkAboutIt}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] text-white dark:text-slate-950 font-semibold shadow-soft transition"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Talk About It</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/calm')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 font-semibold hover:border-[#35B7AA] transition"
        >
          <HeartHandshake className="w-4 h-4 text-[#35B7AA] dark:text-[#42C8B7]" />
          <span>Try Calm Space</span>
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="px-4 py-3 rounded-2xl text-sm font-medium text-[#75818D] dark:text-[#AAB6C5] hover:text-[#202832] dark:hover:text-white transition"
        >
          Skip
        </button>
      </div>
    </div>
  );
};
