import { useCallback, useEffect, useRef, useState } from 'react';
import { AssistantState, SupportedLanguage, VoiceMode, VoiceStyle } from '../types';
import {
  AvailableVoiceOption,
  createSpeechRecognition,
  getSupportedVoices,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  SpeechRecognitionLike,
  stopSpeaking,
} from '../services/voiceService';

const VOICE_PREFS_KEY = 'rescue_mode_voice_v1';

export interface PersistedVoicePrefs {
  voiceURI: string;
  voiceStyle: VoiceStyle;
  language: SupportedLanguage;
  rate: number;
  volume: number;
  autoPlaySpeech: boolean;
  mode: VoiceMode;
}

const DEFAULT_VOICE_PREFS: PersistedVoicePrefs = {
  voiceURI: '',
  voiceStyle: 'Soft and Calm',
  language: 'en-US',
  rate: 1.0,
  volume: 1.0,
  autoPlaySpeech: true,
  mode: 'push-to-talk',
};

export function useVoice(options?: {
  onTranscriptComplete?: (transcript: string) => void;
  onInterrupt?: () => void;
  externalStateOverride?: AssistantState | null;
}) {
  const [prefs, setPrefs] = useState<PersistedVoicePrefs>(() => {
    if (typeof window === 'undefined') return DEFAULT_VOICE_PREFS;
    try {
      const raw = window.localStorage.getItem(VOICE_PREFS_KEY);
      if (!raw) return DEFAULT_VOICE_PREFS;
      return { ...DEFAULT_VOICE_PREFS, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_VOICE_PREFS;
    }
  });

  const [availableVoices, setAvailableVoices] = useState<AvailableVoiceOption[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const stopSpeechFnRef = useRef<(() => void) | null>(null);
  const sessionActiveRef = useRef(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const onTranscriptCompleteRef = useRef(options?.onTranscriptComplete);
  onTranscriptCompleteRef.current = options?.onTranscriptComplete;

  const onInterruptRef = useRef(options?.onInterrupt);
  onInterruptRef.current = options?.onInterrupt;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(prefs)); } catch { /* storage may be unavailable */ }
  }, [prefs]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const refreshVoices = () => {
      const voices = getSupportedVoices();
      setAvailableVoices(voices);
    };
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, []);

  const stopListening = useCallback(() => {
    sessionActiveRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    if (stopSpeechFnRef.current) {
      stopSpeechFnRef.current();
      stopSpeechFnRef.current = null;
    } else {
      stopSpeaking();
    }
    setIsSpeaking(false);
  }, []);

  const interruptAssistant = useCallback(() => {
    cancelSpeech();
    onInterruptRef.current?.();
  }, [cancelSpeech]);

  const startListening = useCallback(async () => {
    setVoiceError(null);

    if (isSpeaking) {
      interruptAssistant();
    }

    if (!isSpeechRecognitionSupported()) {
      setVoiceError('Speech recognition is not supported in this browser. You can use text chat instead.');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const tempStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        tempStream.getTracks().forEach((t) => t.stop());
      } catch {
        setVoiceError('Microphone permission was denied or is unavailable.');
        return;
      }
    }

    stopListening();
    sessionActiveRef.current = true;
    setTranscript('');

    const rec = createSpeechRecognition();
    if (!rec) {
      setVoiceError('Unable to initialize speech recognition.');
      sessionActiveRef.current = false;
      return;
    }

    rec.lang = prefsRef.current.language;
    rec.continuous = prefsRef.current.mode === 'hands-free';
    rec.interimResults = true;

    let finalUtterance = '';

    rec.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? '';
        if (res.isFinal) {
          finalUtterance += text + ' ';
        } else {
          interim += text;
        }
      }
      const combined = (finalUtterance + interim).trim();
      setTranscript(combined);

      if (prefsRef.current.mode === 'hands-free' && finalUtterance.trim()) {
        const completed = finalUtterance.trim();
        finalUtterance = '';
        onTranscriptCompleteRef.current?.(completed);
      }
    };

    rec.onerror = (event: any) => {
      const errCode = event?.error;
      if (errCode === 'no-speech' && prefsRef.current.mode === 'hands-free' && sessionActiveRef.current) {
        return;
      }
      if (errCode === 'aborted') return;
      setVoiceError(errCode ? `Voice recognition error: ${errCode}` : 'Voice recognition encountered an issue.');
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
      const completed = finalUtterance.trim();
      if (prefsRef.current.mode === 'push-to-talk' && completed) {
        onTranscriptCompleteRef.current?.(completed);
      }
      if (sessionActiveRef.current && prefsRef.current.mode === 'hands-free' && !isMutedRef.current) {
        try {
          rec.start();
          setIsListening(true);
        } catch {
          // ignore
        }
      } else {
        sessionActiveRef.current = false;
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setVoiceError('Could not start microphone listening.');
      sessionActiveRef.current = false;
      setIsListening(false);
    }
  }, [interruptAssistant, isSpeaking, stopListening]);

  const speakResponse = useCallback(
    (text: string, forcePlay = false) => {
      const clean = text.trim();
      if (!clean) return;
      setLastSpokenText(clean);

      if (isMutedRef.current && !forcePlay) return;
      if (!prefsRef.current.autoPlaySpeech && !forcePlay) return;

      cancelSpeech();

      const stopFn = speakText({
        text: clean,
        language: prefsRef.current.language,
        voiceURI: prefsRef.current.voiceURI || undefined,
        voiceStyle: prefsRef.current.voiceStyle,
        rate: prefsRef.current.rate,
        volume: isMutedRef.current ? 0 : prefsRef.current.volume,
        onStart: () => {
          setVoiceError(null);
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSpeaking(false);
          stopSpeechFnRef.current = null;
        },
        onError: (errMsg) => {
          setVoiceError(errMsg);
          setIsSpeaking(false);
        },
      });

      stopSpeechFnRef.current = stopFn;
    },
    [cancelSpeech]
  );

  const replayLastResponse = useCallback(() => {
    if (!lastSpokenText) return;
    speakResponse(lastSpokenText, true);
  }, [lastSpokenText, speakResponse]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        cancelSpeech();
      }
      return next;
    });
  }, [cancelSpeech]);

  const updatePrefs = useCallback((patch: Partial<PersistedVoicePrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const previewVoice = useCallback(
    (override?: Partial<PersistedVoicePrefs>) => {
      const merged = { ...prefsRef.current, ...override };
      const sample =
        merged.language === 'hi-IN'
          ? 'नमस्ते, मैं रेस्क्यू मोड हूँ। मैं यहाँ आपकी सहायता के लिए हूँ।'
          : 'Hello, I am Rescue Mode. I am here whenever you want to talk.';
      cancelSpeech();
      const stopFn = speakText({
        text: sample,
        language: merged.language,
        voiceURI: merged.voiceURI || undefined,
        voiceStyle: merged.voiceStyle,
        rate: merged.rate,
        volume: merged.volume,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: (err) => {
          setVoiceError(err);
          setIsSpeaking(false);
        },
      });
      stopSpeechFnRef.current = stopFn;
    },
    [cancelSpeech]
  );

  useEffect(() => {
    return () => {
      stopListening();
      cancelSpeech();
    };
  }, [stopListening, cancelSpeech]);

  const computedState: AssistantState = (() => {
    if (options?.externalStateOverride === 'ERROR' || voiceError) return 'ERROR';
    if (isSpeaking) return 'SPEAKING';
    if (options?.externalStateOverride === 'THINKING') return 'THINKING';
    if (isListening) return 'LISTENING';
    return 'IDLE';
  })();

  return {
    prefs,
    updatePrefs,
    availableVoices,
    isListening,
    isSpeaking,
    isMuted,
    transcript,
    lastSpokenText,
    voiceError,
    assistantState: computedState,
    recognitionSupported: isSpeechRecognitionSupported(),
    synthesisSupported: isSpeechSynthesisSupported(),
    startListening,
    stopListening,
    cancelSpeech,
    interruptAssistant,
    speakResponse,
    replayLastResponse,
    toggleMute,
    previewVoice,
  };
}
