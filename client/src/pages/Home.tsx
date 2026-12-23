import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HeartHandshake, MessageSquare, Mic, Moon, ShieldAlert, SlidersHorizontal, Smile, Sun,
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
    <div className="pathway-home flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-5 safe-area-pt">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-[#35B7AA] dark:bg-[#42C8B7] shadow-[0_0_14px_rgba(53,183,170,.55)]" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#278F86] dark:text-[#72D5C7]">PATHWAY</p>
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">Your space · RESCUE MODE</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="pathway-icon-button">
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#202832]" />}
          </button>
          <Link to="/settings" aria-label="Settings" className="pathway-icon-button">
            <SlidersHorizontal className="w-4 h-4 text-[#202832] dark:text-[#F9FAFB]" />
          </Link>
        </div>
      </header>

      <section className="pathway-hero relative overflow-hidden rounded-[2rem] border border-white/70 dark:border-white/10 px-5 sm:px-8 pt-8 pb-9 flex flex-col items-center text-center gap-4 shadow-soft">
        <div aria-hidden="true" className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#BDECE6]/50 dark:bg-[#42C8B7]/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-[#F4DDF2]/70 dark:bg-[#35B7AA]/10 blur-3xl" />
        <div className="relative z-10 py-1"><AIOrb state={assistantState} size="lg" /></div>
        <div className="relative z-10 space-y-2 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#398F83] dark:text-[#72D5C7]">A little space to breathe</p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#202832] dark:text-[#F9FAFB]">You&apos;re not alone. I&apos;m here to listen.</h1>
          <p className="text-sm sm:text-base text-[#657681] dark:text-[#AAB6C5]">Take things one step at a time. Chat, use voice, or simply pause in your calm space.</p>
        </div>
      </section>

      <section aria-label="Primary actions" className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <Link to="/chat" className="pathway-action pathway-action-primary">
          <MessageSquare className="w-5 h-5 shrink-0" /><span>Talk to Someone</span>
        </Link>
        <Link to="/voice" className="pathway-action">
          <Mic className="w-5 h-5 text-[#35B7AA] dark:text-[#42C8B7] shrink-0" /><span>Start Voice</span>
        </Link>
        <Link to="/calm" className="pathway-action">
          <HeartHandshake className="w-5 h-5 text-[#35B7AA] dark:text-[#42C8B7] shrink-0" /><span>Calm Space</span>
        </Link>
      </section>

      <section className="pathway-glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#BDECE6]/60 dark:bg-[#273548] flex items-center justify-center text-[#35B7AA] dark:text-[#42C8B7]"><Smile className="w-5 h-5" /></div>
          <div>
            <p className="text-sm font-semibold text-[#202832] dark:text-[#F9FAFB]">How are you feeling right now?</p>
            <p className="text-xs text-[#75818D] dark:text-[#AAB6C5]">{selectedMood ? `Current check-in: ${selectedMood === 'unsure' ? 'Not sure' : selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)}` : 'No pressure — share anytime.'}</p>
          </div>
        </div>
        <Link to="/mood" className="self-end sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold bg-[#DDF5F1] dark:bg-[#273548] text-[#267E78] dark:text-[#F9FAFB] hover:bg-[#C8EEE8] transition">Check in</Link>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#75818D] dark:text-[#AAB6C5]">Suggested Starters</h2>
        <SuggestedPrompts onSelect={handleStarterClick} />
      </section>

      <section className="pt-1">
        <Link to="/emergency" className="pathway-emergency-banner flex items-center justify-between gap-3 p-4 rounded-2xl text-rose-950 dark:text-rose-100 transition">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">Emergency Help &amp; Trusted Circle</p>
              <p className="text-xs text-rose-800/80 dark:text-rose-200/80">Immediate guidance, support numbers, and trusted contacts</p>
            </div>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-xl bg-rose-600 text-white shrink-0">Help</span>
        </Link>
      </section>
    </div>
  );
};
