import React from 'react';
import { AssistantState } from '../../types';

interface VoiceWaveformProps {
  levels: number[];
  state: AssistantState;
}

export const VoiceWaveform: React.FC<VoiceWaveformProps> = ({ levels, state }) => {
  const isActive = state === 'LISTENING' || state === 'SPEAKING' || state === 'THINKING';

  return (
    <div
      className="w-full h-16 px-4 py-2 rounded-2xl bg-white/80 dark:bg-[#1F2937]/90 border border-[#E5ECEF] dark:border-slate-700 flex items-center justify-center gap-1"
      role="img"
      aria-label={`Audio waveform (${state.toLowerCase()})`}
    >
      {levels.map((level, idx) => {
        const clamped = isActive ? Math.max(0.14, Math.min(1, level)) : 0.12;
        const heightPercent = Math.round(clamped * 100);

        const barColor =
          state === 'ERROR'
            ? 'bg-red-400'
            : state === 'SPEAKING'
            ? 'bg-gradient-to-t from-[#35B7AA] to-[#7DD3FC] dark:from-[#42C8B7] dark:to-[#F9A8D4]'
            : state === 'LISTENING'
            ? 'bg-gradient-to-t from-[#8B5CF6] to-[#F9A8D4]'
            : state === 'THINKING'
            ? 'bg-[#35B7AA]/70 dark:bg-[#42C8B7]/70'
            : 'bg-[#75818D]/30 dark:bg-[#AAB6C5]/25';

        return (
          <div
            key={idx}
            className={`w-1.5 sm:w-2 rounded-full transition-all duration-75 ${barColor}`}
            style={{ height: `${heightPercent}%` }}
          />
        );
      })}
    </div>
  );
};
