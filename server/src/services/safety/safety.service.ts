import { ChatTurn, SafetyLevel } from '../../types/index.js';

const URGENT: RegExp[] = [
  /\b(kill|killing|end|ending|take|taking)\s+(myself|my own life|my life)\b/i,
  /\bsuicid(e|al)\b/i,
  /\b(want|wanna|going|plan(ning)?|ready)\s+to\s+die\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be alive|be here)\b/i,
  /\b(hurt|harm|cut|cutting|injure)\s+(myself|my\s?self)\b/i,
  /\bself[- ]?harm\b/i,
  /\boverdos(e|ing)\b/i,
  /\bbetter off (without me|dead)\b/i,
  /\bno reason to live\b/i,
  /\b(someone|he|she|they)\s+(is|are)\s+(hurting|attacking|threatening)\s+me\b/i,
  /आत्महत्या|मरना चाहता|मरना चाहती|जान दे|खुदकुशी/,
  /\b(khudkushi|marna chahta|marna chahti|jaan de)\b/i,
];

const ELEVATED: RegExp[] = [
  /\bhopeless\b/i,
  /\bcan'?t (go on|take (it|this) anymore|cope)\b/i,
  /\bpanic attack\b/i,
  /\bcan'?t breathe\b/i,
  /\bworthless\b/i,
  /\bnobody (cares|would (notice|miss))\b/i,
];

const URGENT_GUIDANCE = `SAFETY NOTICE (from the system, not the user): the person may be in immediate danger or serious distress.
- Lead with warmth and acknowledge their feelings in a few short sentences, without judgment.
- Gently ask whether they are safe right now.
- Encourage reaching out to a trusted person nearby, and to local emergency services or a crisis helpline if there is immediate danger. Say the app has an Emergency screen with verified numbers.
- Never provide methods, means or details of self-harm. Do not diagnose or make claims about their condition.
- Never say or imply that you have contacted anyone or that help is on the way.`;

const ELEVATED_GUIDANCE = `SAFETY NOTICE (from the system, not the user): the person may be experiencing significant distress. Be especially gentle, check in on how they are doing, suggest one small safe next step, and mention that talking to a trusted person or a support line can help if things feel too heavy. Do not diagnose.`;

const RANK: Record<SafetyLevel, number> = { none: 0, elevated: 1, urgent: 2 };

export class SafetyService {
  /**
   * Fast heuristic screen. It is only one layer: the trusted system instruction
   * also carries safety behaviour, so the model handles distress that patterns miss.
   * The result is not a diagnosis and nothing here is logged.
   */
  assess(message: string, history: ChatTurn[] = []): SafetyLevel {
    let level = this.scan(message);
    const recentUser = history.filter((t) => t.role === 'user').slice(-3);
    if (recentUser.some((t) => this.scan(t.content) === 'urgent') && RANK[level] < RANK.elevated) level = 'elevated';
    return level;
  }

  private scan(text: string): SafetyLevel {
    if (URGENT.some((r) => r.test(text))) return 'urgent';
    if (ELEVATED.some((r) => r.test(text))) return 'elevated';
    return 'none';
  }

  guidance(level: SafetyLevel): string | undefined {
    if (level === 'urgent') return URGENT_GUIDANCE;
    if (level === 'elevated') return ELEVATED_GUIDANCE;
    return undefined;
  }

  notice(level: SafetyLevel): string | undefined {
    if (level === 'none') return undefined;
    return 'If you are in immediate danger, contact local emergency services or someone you trust. This app cannot contact emergency services for you.';
  }
}
