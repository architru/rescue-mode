import { SupportedLanguage, VoiceStyle } from '../types';

export interface AvailableVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  return Boolean(SpeechRec);
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (!isSpeechRecognitionSupported()) return null;
  const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  return new SpeechRec();
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSupportedVoices(language?: SupportedLanguage): AvailableVoiceOption[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  const prefix = language ? language.split('-')[0].toLowerCase() : null;

  const filtered = prefix
    ? voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix))
    : voices;

  return filtered.map((v) => ({
    voiceURI: v.voiceURI,
    name: v.name,
    lang: v.lang,
    localService: v.localService,
  }));
}

export function getStyleRateAdjustment(style: VoiceStyle): number {
  switch (style) {
    case 'Soft and Calm':
      return 0.9;
    case 'Friendly and Conversational':
      return 1.03;
    case 'Clear and Neutral':
    default:
      return 1.0;
  }
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakText(options: {
  text: string;
  language: SupportedLanguage;
  voiceURI?: string;
  voiceStyle: VoiceStyle;
  rate: number;
  volume: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}): (() => void) {
  const { text, language, voiceURI, voiceStyle, rate, volume, onStart, onEnd, onError } = options;

  if (!isSpeechSynthesisSupported()) {
    onError?.('Speech playback is not supported in this browser.');
    onEnd?.();
    return () => {};
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;

  const voices = window.speechSynthesis.getVoices() || [];
  if (voiceURI) {
    const matched = voices.find((v) => v.voiceURI === voiceURI);
    if (matched) utterance.voice = matched;
  }
  if (!utterance.voice) {
    const langPrefix = language.split('-')[0].toLowerCase();
    const fallbackVoice = voices.find((v) => v.lang?.toLowerCase().startsWith(langPrefix));
    if (fallbackVoice) utterance.voice = fallbackVoice;
  }

  const styleMult = getStyleRateAdjustment(voiceStyle);
  utterance.rate = Math.min(1.6, Math.max(0.5, rate * styleMult));
  utterance.volume = Math.min(1, Math.max(0, volume));

  let cancelled = false;

  utterance.onstart = () => {
    if (!cancelled) onStart?.();
  };

  utterance.onend = () => {
    if (!cancelled) onEnd?.();
  };

  utterance.onerror = (ev: any) => {
    if (cancelled) return;
    if (ev?.error === 'interrupted' || ev?.error === 'canceled') {
      onEnd?.();
      return;
    }
    onError?.(ev?.error ? `Speech playback error: ${ev.error}` : 'Unable to play speech.');
    onEnd?.();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    onError?.('Speech synthesis failed to start.');
    onEnd?.();
  }

  return () => {
    cancelled = true;
    stopSpeaking();
  };
}
