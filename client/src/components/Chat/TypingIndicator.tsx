import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface TypingIndicatorProps {
  label?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ label = 'Thinking...' }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex items-start gap-2.5 px-1 py-2" aria-live="polite">
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7DD3FC] via-[#F9A8D4] to-[#A7F3D0] shrink-0 shadow-sm" />
      <div className="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-white dark:bg-[#1F2937] border border-[#E5ECEF] dark:border-slate-700 shadow-soft flex items-center gap-2">
        <span className="text-xs font-medium text-[#75818D] dark:text-[#AAB6C5]">{label}</span>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="w-1.5 h-1.5 rounded-full bg-[#35B7AA] dark:bg-[#42C8B7]"
              animate={
                prefersReducedMotion
                  ? { opacity: 0.7 }
                  : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 1.1, repeat: Infinity, delay: dot * 0.18 }
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};
