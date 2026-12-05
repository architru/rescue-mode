import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Feather, Play, Sparkles, Square, Sun } from 'lucide-react';

const GROUNDING_STEPS = [
  'Look around and name 5 things you can see right now.',
  'Notice 4 physical things you can touch or feel (chair, fabric, floor).',
  'Listen for 3 sounds near you or further away.',
  'Notice 2 scents or take 2 gentle breaths through your nose.',
  'Name 1 thing you appreciate about this moment.',
];

const CALM_ACTIVITIES = [
  {
    title: 'Quiet Reflection',
    description: 'Sit comfortably for a minute and let thoughts pass without judging or fixing them.',
    icon: Feather,
  },
  {
    title: 'Gentle Stretching',
    description: 'Roll your shoulders back softly, unclench your jaw, and stretch your neck gently.',
    icon: Sun,
  },
  {
    title: 'Listening to Calming Sounds',
    description: 'Step away to your own preferred calming audio or nature soundscape (no autoplay here).',
    icon: Sparkles,
  },
  {
    title: 'Taking a Short Break',
    description: 'Rest your eyes away from screens for 60 seconds and drink a glass of water.',
    icon: Compass,
  },
];

export const CalmSpacePage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const [breathingActive, setBreathingActive] = useState(false);
  const [phase, setPhase] = useState<'Breathe in gently' | 'Breathe out softly'>('Breathe in gently');
  const [durationSeconds, setDurationSeconds] = useState<number>(60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(60);

  const [groundingStep, setGroundingStep] = useState<number>(0);

  useEffect(() => {
    if (!breathingActive) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          return durationSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    const phaseTimer = window.setInterval(() => {
      setPhase((prev) => (prev === 'Breathe in gently' ? 'Breathe out softly' : 'Breathe in gently'));
    }, 4000);

    return () => {
      clearInterval(timer);
      clearInterval(phaseTimer);
    };
  }, [breathingActive, durationSeconds]);

  const startBreathing = () => {
    setRemainingSeconds(durationSeconds);
    setPhase('Breathe in gently');
    setBreathingActive(true);
  };

  const stopBreathing = () => {
    setBreathingActive(false);
    setRemainingSeconds(durationSeconds);
  };

  return (
    <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 pt-4 pb-8 space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202832] dark:text-[#F9FAFB]">Calm Space</h1>
        <p className="text-xs sm:text-sm text-[#75818D] dark:text-[#AAB6C5]">
          Gentle breathing, grounding, and low-pressure activities you can stop anytime.
        </p>
      </header>

      <section className="p-6 rounded-3xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex flex-col items-center text-center space-y-5">
        <h2 className="text-lg font-bold text-[#202832] dark:text-[#F9FAFB]">Guided Breathing</h2>

        <div className="relative flex items-center justify-center w-44 h-44">
          <motion.div
            animate={
              breathingActive && !prefersReducedMotion
                ? {
                    scale: phase === 'Breathe in gently' ? [1, 1.28] : [1.28, 1],
                  }
                : { scale: 1 }
            }
            transition={{ duration: 4, ease: 'easeInOut' }}
            className="w-32 h-32 rounded-full bg-gradient-to-tr from-[#BDECE6] via-[#7DD3FC]/60 to-[#DDD6FE]/70 dark:from-[#273548] dark:to-[#35B7AA]/40 border border-[#35B7AA]/40 flex items-center justify-center shadow-inner"
          >
            <span className="text-xs sm:text-sm font-semibold text-[#202832] dark:text-[#F9FAFB] px-3">
              {breathingActive ? phase : 'Ready'}
            </span>
          </motion.div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#75818D] dark:text-[#AAB6C5]">
          <label htmlFor="breath-duration" className="font-medium">
            Session length:
          </label>
          <select
            id="breath-duration"
            disabled={breathingActive}
            value={durationSeconds}
            onChange={(e) => {
              const val = Number(e.target.value);
              setDurationSeconds(val);
              setRemainingSeconds(val);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-[#202832] dark:text-[#F9FAFB] font-semibold"
          >
            <option value={30}>30 seconds</option>
            <option value={60}>1 minute</option>
            <option value={120}>2 minutes</option>
          </select>
          {breathingActive && <span className="font-semibold text-[#35B7AA] dark:text-[#42C8B7]">{remainingSeconds}s left</span>}
        </div>

        <div className="flex items-center gap-3">
          {!breathingActive ? (
            <button
              type="button"
              onClick={startBreathing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#35B7AA] hover:bg-[#2ea397] dark:bg-[#42C8B7] text-white dark:text-slate-950 font-semibold transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Breathing</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopBreathing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-semibold transition"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#202832] dark:text-[#F9FAFB]">Grounding Activity</h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAF8F7] dark:bg-[#273548] text-[#35B7AA] dark:text-[#42C8B7]">
            Step {groundingStep + 1} of {GROUNDING_STEPS.length}
          </span>
        </div>

        <p className="text-base text-[#202832] dark:text-[#F9FAFB] font-medium leading-relaxed">
          {GROUNDING_STEPS[groundingStep]}
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setGroundingStep((prev) => (prev + 1) % GROUNDING_STEPS.length)}
            className="px-4 py-2 rounded-xl bg-[#35B7AA] dark:bg-[#42C8B7] text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
          >
            Next Prompt
          </button>
          <button
            type="button"
            onClick={() => setGroundingStep(0)}
            className="px-3.5 py-2 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-xs sm:text-sm font-medium"
          >
            Reset
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#202832] dark:text-[#F9FAFB]">Calm Activities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CALM_ACTIVITIES.map((act) => {
            const Icon = act.icon;
            return (
              <div
                key={act.title}
                className="p-4 rounded-2xl bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex items-start gap-3.5"
              >
                <div className="p-2.5 rounded-xl bg-[#EAF8F7] dark:bg-[#273548] text-[#35B7AA] dark:text-[#42C8B7] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#202832] dark:text-[#F9FAFB]">{act.title}</h3>
                  <p className="text-xs text-[#75818D] dark:text-[#AAB6C5] mt-1 leading-relaxed">
                    {act.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
