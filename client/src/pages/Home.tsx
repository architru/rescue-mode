import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartHandshake, MessageSquare, Mic, Moon, ShieldAlert, SlidersHorizontal, Smile, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIOrb } from '../components/AIOrb/AIOrb';
import { SuggestedPrompts } from '../components/Chat/SuggestedPrompts';

const moodItems = [
  { id: 'calm', label: 'Peaceful', emoji: '😌' },
  { id: 'stressed', label: 'Anxious', emoji: '😟' },
  { id: 'sad', label: 'Sad', emoji: '😔' },
  { id: 'happy', label: 'Neutral', emoji: '😐' },
  { id: 'overwhelmed', label: 'Overwhelmed', emoji: '😣' },
] as const;

export const Home: React.FC = () => {
  const { assistantState, isDark, toggleTheme, selectedMood, setSelectedMood, chat } = useApp();
  const navigate = useNavigate();
  const selectedIndex = Math.max(0, moodItems.findIndex((m) => m.id === selectedMood));
  const handleStarterClick = async (prompt: string) => { navigate('/chat'); await chat.sendMessage(prompt); };

  return (
    <div className="pathway-home flex-1 flex flex-col max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-5 safe-area-pt">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-[#35B7AA] shadow-[0_0_14px_rgba(53,183,170,.55)]" /><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#278F86]">PATHWAY</p><p className="text-xs text-[#75818D]">Your space · RESCUE MODE</p></div></div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="pathway-icon-button">{isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#202832]" />}</button>
          <Link to="/settings" aria-label="Settings" className="pathway-icon-button"><SlidersHorizontal className="w-4 h-4 text-[#202832] dark:text-white" /></Link>
        </div>
      </header>

      <section className="pathway-hero relative overflow-hidden rounded-[2rem] border border-white/70 px-5 sm:px-8 pt-7 pb-8 flex flex-col items-center text-center gap-3">
        <div aria-hidden="true" className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#BDECE6]/50 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-20 -left-12 w-56 h-56 rounded-full bg-[#F4DDF2]/70 blur-3xl" />
        <div className="relative z-10 py-1 pathway-orb-stage"><AIOrb state={assistantState} size="lg" /></div>
        <div className="relative z-10 space-y-2 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#398F83]">A little space to breathe</p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#202832] dark:text-white">You&apos;re not alone. I&apos;m here to listen.</h1>
          <p className="text-sm sm:text-base text-[#657681] dark:text-slate-300">Take things one step at a time. Chat, use voice, or simply pause in your calm space.</p>
        </div>
      </section>

      <section aria-label="Primary actions" className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <Link to="/chat" className="pathway-action pathway-action-primary"><MessageSquare className="w-5 h-5 shrink-0" /><span>Talk to Someone</span></Link>
        <Link to="/voice" className="pathway-action"><Mic className="w-5 h-5 text-[#35B7AA] shrink-0" /><span>Start Voice</span></Link>
        <Link to="/calm" className="pathway-action"><HeartHandshake className="w-5 h-5 text-[#35B7AA] shrink-0" /><span>Calm Space</span></Link>
      </section>

      <section className="pathway-glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0"><div className="w-10 h-10 rounded-xl bg-[#DDF5F1] flex items-center justify-center text-[#35B7AA] shrink-0"><Smile className="w-5 h-5" /></div><div><p className="text-sm font-semibold text-[#202832] dark:text-white">How are you feeling right now?</p><p className="text-xs text-[#75818D] dark:text-slate-300">No pressure — share anytime.</p></div></div>
        <div className="flex flex-1 items-center justify-between gap-2 sm:max-w-sm">
          <div className="grid grid-cols-5 gap-1 flex-1">{moodItems.map((m, i) => <button key={m.id} type="button" onClick={() => setSelectedMood(m.id)} aria-label={m.label} aria-pressed={selectedMood === m.id} className={`mood-dot flex flex-col items-center gap-1 rounded-xl py-1 ${selectedMood === m.id ? 'mood-dot-active' : ''}`}><span className="text-xl leading-6">{m.emoji}</span><span className="text-[9px] text-[#75818D] dark:text-slate-300">{m.label}</span></button>)}</div>
          <Link to="/mood" className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#DDF5F1] dark:bg-[#273548] text-[#267E78] dark:text-white shrink-0">Check in</Link>
        </div>
      </section>

      <section className="space-y-2.5"><h2 className="text-xs font-semibold uppercase tracking-wider text-[#75818D] dark:text-slate-300">Suggested Starters</h2><SuggestedPrompts onSelect={handleStarterClick} /></section>
      <section className="pt-1"><Link to="/emergency" className="pathway-emergency-banner flex items-center justify-between gap-3 p-4 rounded-2xl text-rose-950 dark:text-rose-100 transition"><div className="flex items-center gap-3 min-w-0"><ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-300 shrink-0" /><div className="min-w-0"><p className="text-sm font-semibold">Emergency Help &amp; Trusted Circle</p><p className="text-xs text-rose-800/80 dark:text-rose-200/80">Immediate guidance, support numbers, and trusted contacts</p></div></div><span className="text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-xl bg-rose-600 text-white shrink-0">Help</span></Link></section>
    </div>
  );
};
