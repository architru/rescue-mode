import { Mood } from '../../schemas/mood.schema.js';

const MESSAGES: Record<Mood, string> = {
  happy: "It's lovely that you're feeling good. Thank you for sharing how you're feeling.",
  calm: 'A calm moment is a good place to be. Thank you for sharing how you\'re feeling.',
  stressed: "Thank you for sharing how you're feeling. We don't have to solve everything at once.",
  sad: "Thank you for sharing how you're feeling. You don't have to carry it alone.",
  confused: "Thank you for sharing how you're feeling. We can untangle things one step at a time.",
  overwhelmed: "Thank you for sharing how you're feeling. Let's slow things down together.",
  unsure: "Thank you for sharing how you're feeling. You don't need a label to check in.",
};

// Stateless: nothing is stored, scored or interpreted.
export class MoodService {
  respond(mood: Mood): { success: true; message: string } {
    return { success: true, message: MESSAGES[mood] };
  }
}
