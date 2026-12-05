import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { AssistantState } from '../../types';

interface AIOrbProps {
  state: AssistantState;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-20 h-20',
  md: 'w-32 h-32',
  lg: 'w-44 h-44 sm:w-52 sm:h-52',
};

export const AIOrb: React.FC<AIOrbProps> = ({ state, size = 'lg', className = '' }) => {
  const prefersReducedMotion = useReducedMotion();
  const dimensions = SIZE_MAP[size];
  const isError = state === 'ERROR';

  const getAnimateProps = () => {
    if (prefersReducedMotion || isError) {
      return { scale: 1, y: 0, rotate: 0 };
    }

    switch (state) {
      case 'LISTENING':
        return {
          scale: [1, 1.07, 1],
          y: [0, -3, 0],
          transition: { duration: 2.1, repeat: Infinity, ease: 'easeInOut' },
        };
      case 'THINKING':
        return {
          scale: [1, 1.04, 1],
          rotate: [0, 360],
          transition: {
            scale: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 7.5, repeat: Infinity, ease: 'linear' },
          },
        };
      case 'SPEAKING':
        return {
          scale: [1, 1.1, 0.97, 1.08, 1],
          y: [0, -4, 0],
          transition: { duration: 1.35, repeat: Infinity, ease: 'easeInOut' },
        };
      case 'IDLE':
      default:
        return {
          y: [0, -7, 0],
          scale: [1, 1.015, 1],
          transition: { duration: 4.6, repeat: Infinity, ease: 'easeInOut' },
        };
    }
  };

  const glowColor = isError
    ? 'rgba(239, 68, 68, 0.35)'
    : state === 'SPEAKING'
    ? 'rgba(53, 183, 170, 0.45)'
    : state === 'LISTENING'
    ? 'rgba(167, 139, 250, 0.4)'
    : 'rgba(125, 211, 252, 0.35)';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      role="img"
      aria-label={`Rescue Mode AI Orb status: ${state}`}
    >
      <div
        className="absolute inset-0 rounded-full blur-2xl transition-all duration-500 pointer-events-none"
        style={{
          background: isError
            ? 'radial-gradient(circle, rgba(248,113,113,0.4) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(165,243,252,0.55) 0%, rgba(249,168,212,0.35) 45%, rgba(196,181,253,0.25) 75%, transparent 100%)',
          transform: state === 'SPEAKING' ? 'scale(1.22)' : 'scale(1.08)',
        }}
      />

      <motion.div
        animate={getAnimateProps()}
        className={`relative ${dimensions} rounded-full overflow-hidden border border-white/60 dark:border-white/15`}
        style={{
          boxShadow: `0 16px 40px ${glowColor}, inset 0 2px 14px rgba(255, 255, 255, 0.85), inset 0 -10px 20px rgba(99, 102, 241, 0.16)`,
          background: isError
            ? 'linear-gradient(135deg, #FCA5A5 0%, #F87171 55%, #FECACA 100%)'
            : 'conic-gradient(from 140deg at 50% 50%, #7DD3FC 0deg, #F9A8D4 85deg, #DDD6FE 170deg, #A7F3D0 255deg, #FDE68A 315deg, #7DD3FC 360deg)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.22) 36%, transparent 68%)',
          }}
        />
        <div className="absolute inset-3 rounded-full bg-white/25 dark:bg-slate-900/20 backdrop-blur-[2px] border border-white/30 pointer-events-none" />
        {isError && (
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center text-red-950 bg-red-100/60 backdrop-blur-sm">
            <AlertTriangle className="w-7 h-7 text-red-600" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-semibold tracking-wide uppercase">Alert</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};
