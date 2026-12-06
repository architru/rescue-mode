import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  MessageSquare,
  Mic,
  Moon,
  ShieldAlert,
  SlidersHorizontal,
  Smile,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIOrb } from '../components/AIOrb/AIOrb';
import { SuggestedPrompts } from '../components/Chat/SuggestedPrompts';

export const Home: React.FC = () => {
  const { assistantState, isDark, toggleTheme, selectedMood, chat } = useApp();
  const navigate = useNavigate();

  const handleStarterClick = async (prompt: string) => {
    navigate('/chat');
    await chat.sendMessage(prompt);
  };

  return (
    <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-6 safe-area-pt">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-[#35B7AA] dark:bg-[#42C8B7]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#35B7AA] dark:text-[#42C8B7]">
              PATHWAY
            </p>
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">Your space · RESCUE MODE</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft hover:border-[#35B7AA] transition"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#202832]" />}
          </button>
          <Link
            to="/settings"
            aria-label="Settings"
            className="p-2.5 rounded-xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft hover:border-[#35B7AA] transition"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#202832] dark:text-[#F9FAFB]" />
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-[2rem] border border-[#D7EEEA] dark:border-slate-700 bg-gradient-to-br from-white via-[#F2FBF9] to-[#E1F5F0] dark:from-[#1F2937] dark:via-[#1B3035] dark:to-[#173B3A] px-5 sm:px-8 pt-7 pb-8 flex flex-col items-center text-center space-y-4 shadow-soft">
        <div aria-hidden="true" className="absolute -top-16 -right-12 w-48 h-48 rounded-full bg-[#BDECE6]/40 dark:bg-[#42C8B7]/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-12 w-48 h-48 rounded-full bg-[#D9F2E6]/70 dark:bg-[#35B7AA]/10 blur-2xl" />
        <div className="relative z-10">
          <AIOrb state={assistantState} size="lg" />
        </div>

        <div className="relative z-10 space-y-2 max-w-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#398F83] dark:text-[#72D5C7]">
            A little space to breathe
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#202832] dark:text-[#F9FAFB]">
            You&apos;re not alone. I&apos;m here to listen.
          </h1>
          <p className="text-sm sm:text-base text-[#657681] dark:text-[#AAB6C5]">
            Take things one step at a time. Chat, use voice, or simply pause in your calm space.
          </p>
        </div>
      </section>

      <section aria-label="Primary actions" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link
          to="/chat"
          className="flex items-center justify-center sm:justify-start gap-3 p-4 rounded-2xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] dark:hover:bg-[#35b5a5] text-white dark:text-slate-950 font-semibold shadow-soft transition"
        >
          <MessageSquare className="w-5 h-5 shrink-0" />
          <span>Talk to Someone</span>
        </Link>

        <Link
          to="/voice"
          className="flex items-center justify-center sm:justify-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 hover:border-[#35B7AA] dark:hover:border-[#42C8B7] font-semibold shadow-soft transition"
        >
          <Mic className="w-5 h-5 text-[#35B7AA] dark:text-[#42C8B7] shrink-0" />
          <span>Start Voice</span>
        </Link>

        <Link
          to="/calm"
          className="flex items-center justify-center sm:justify-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 hover:border-[#35B7AA] dark:hover:border-[#42C8B7] font-semibold shadow-soft transition"
        >
          <HeartHandshake className="w-5 h-5 text-[#35B7AA] dark:text-[#42C8B7] shrink-0" />
          <span>Calm Space</span>
        </Link>
      </section>

      <section className="p-4 rounded-2xl bg-white/90 dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#BDECE6]/60 dark:bg-[#273548] flex items-center justify-center text-[#35B7AA] dark:text-[#42C8B7]">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#202832] dark:text-[#F9FAFB]">Optional Mood Check-in</p>
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">
              {selectedMood ? `Current check-in: ${selectedMood === 'unsure' ? 'Not sure' : selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)}` : 'No pressure — share how you feel anytime.'}
            </p>
          </div>
        </div>
        <Link
          to="/mood"
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EAF8F7] dark:bg-[#273548] text-[#202832] dark:text-[#F9FAFB] hover:bg-[#BDECE6] dark:hover:bg-slate-600 transition shrink-0"
        >
          Check in
        </Link>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">
          Suggested Starters
        </h2>
        <SuggestedPrompts onSelect={handleStarterClick} />
      </section>

      <section className="pt-1">
        <Link
          to="/emergency"
          className="flex items-center justify-between p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 hover:bg-rose-100/80 dark:hover:bg-rose-950/50 transition"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Emergency Help &amp; Trusted Circle</p>
              <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                Immediate guidance, support numbers, and trusted contacts
              </p>
            </div>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-rose-600 text-white">
            Help
          </span>
        </Link>
      </section>
    </div>
  );
};
