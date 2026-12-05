import { z } from 'zod';

export const MOODS = ['happy', 'calm', 'stressed', 'sad', 'confused', 'overwhelmed', 'unsure'] as const;
export type Mood = (typeof MOODS)[number];

// The React app uses "not-sure"; accept it as an alias for "unsure".
export const moodSchema = z.object({
  mood: z.preprocess((v) => (v === 'not-sure' ? 'unsure' : v), z.enum(MOODS)),
});
