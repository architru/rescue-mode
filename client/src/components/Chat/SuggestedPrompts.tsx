import React from 'react';
import { Sparkles } from 'lucide-react';

const DEFAULT_SUGGESTIONS = [
  'I want someone to listen.',
  "I'm feeling stressed.",
  'Help me think through something.',
  "Let's have a casual conversation.",
  'Teach me something interesting.',
];

interface SuggestedPromptsProps {
  prompts?: string[];
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({
  prompts = DEFAULT_SUGGESTIONS,
  onSelect,
  disabled = false,
}) => {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested conversation starters">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 leading-5 rounded-full text-xs sm:text-sm font-medium bg-white/90 dark:bg-[#1F2937] text-[#202832] dark:text-[#F9FAFB] border border-[#E5ECEF] dark:border-slate-700 hover:border-[#35B7AA] dark:hover:border-[#42C8B7] hover:bg-[#BDECE6]/30 dark:hover:bg-[#273548] transition-all disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#35B7AA] dark:text-[#42C8B7] shrink-0" />
          <span>{prompt}</span>
        </button>
      ))}
    </div>
  );
};
