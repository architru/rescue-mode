import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AssistantState,
  EmergencyResource,
  MoodId,
  PrivacySettings,
  ThemeMode,
  TrustedContact,
} from '../types';
import { useTheme } from '../hooks/useTheme';
import { useChat } from '../hooks/useChat';
import { useVoice } from '../hooks/useVoice';

const CONTACTS_STORAGE_KEY = 'rescue_mode_contacts_v1';
const PRIVACY_STORAGE_KEY = 'rescue_mode_privacy_v1';
const MOOD_STORAGE_KEY = 'rescue_mode_last_mood_v1';

const DEFAULT_EMERGENCY_RESOURCES: EmergencyResource[] = [
  {
    id: 'emergency-local',
    title: 'Local Emergency Services',
    subtitle: 'Immediate life-threatening or physical emergency',
    phone: '112',
    notes: 'Dial your local emergency number immediately if you or someone nearby is in physical danger.',
  },
  {
    id: 'helpline-kirans',
    title: 'Tele-MANAS / National Mental Health Support (India)',
    subtitle: 'Confidential support & guidance',
    phone: '14416',
    notes: 'Available for emotional distress and mental health guidance; availability may vary by region.',
  },
  {
    id: 'helpline-988',
    title: '988 Suicide & Crisis Lifeline (US / Canada)',
    subtitle: 'Free, confidential support by call or text',
    phone: '988',
    notes: 'If you are located in the US or Canada, call or text 988 to reach trained crisis counselors.',
  },
];

interface AppContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
  toggleTheme: () => void;
  privacy: PrivacySettings;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
  deleteAllLocalData: () => void;
  selectedMood: MoodId | null;
  setSelectedMood: (mood: MoodId | null) => void;
  moodNote: string;
  setMoodNote: (note: string) => void;
  contacts: TrustedContact[];
  addContact: (contact: Omit<TrustedContact, 'id'>) => void;
  updateContact: (id: string, patch: Partial<Omit<TrustedContact, 'id'>>) => void;
  deleteContact: (id: string) => void;
  emergencyResources: EmergencyResource[];
  chat: ReturnType<typeof useChat>;
  voice: ReturnType<typeof useVoice>;
  assistantState: AssistantState;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { themeMode, setThemeMode, isDark, toggleTheme } = useTheme();

  const [privacy, setPrivacy] = useState<PrivacySettings>(() => {
    if (typeof window === 'undefined') {
      return { shareMoodWithBackend: false, saveChatLocally: true };
    }
    try {
      const raw = window.localStorage.getItem(PRIVACY_STORAGE_KEY);
      if (!raw) return { shareMoodWithBackend: false, saveChatLocally: true };
      return { shareMoodWithBackend: false, saveChatLocally: true, ...JSON.parse(raw) };
    } catch {
      return { shareMoodWithBackend: false, saveChatLocally: true };
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(privacy));
  }, [privacy]);

  const [selectedMood, setSelectedMoodState] = useState<MoodId | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(MOOD_STORAGE_KEY);
      if (!raw) return null;
      const storedMood = JSON.parse(raw)?.mood;
      const validMoods: MoodId[] = ['happy', 'calm', 'stressed', 'sad', 'confused', 'overwhelmed', 'unsure'];
      if (validMoods.includes(storedMood)) return storedMood;
      const legacy: Record<string, MoodId> = { Happy: 'happy', Calm: 'calm', Stressed: 'stressed', Sad: 'sad', Confused: 'confused', Overwhelmed: 'overwhelmed', 'Not sure': 'unsure' };
      return legacy[storedMood] ?? null;
    } catch {
      return null;
    }
  });

  const [moodNote, setMoodNote] = useState('');

  const setSelectedMood = useCallback((mood: MoodId | null) => {
    setSelectedMoodState(mood);
    if (typeof window !== 'undefined') {
      if (mood) {
        window.localStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify({ mood, updatedAt: Date.now() }));
      } else {
        window.localStorage.removeItem(MOOD_STORAGE_KEY);
      }
    }
  }, []);

  const [contacts, setContacts] = useState<TrustedContact[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CONTACTS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
  }, [contacts]);

  const addContact = useCallback((contact: Omit<TrustedContact, 'id'>) => {
    const newItem: TrustedContact = {
      ...contact,
      id: `tc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    setContacts((prev) => [...prev, newItem]);
  }, []);

  const updateContact = useCallback((id: string, patch: Partial<Omit<TrustedContact, 'id'>>) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updatePrivacy = useCallback((patch: Partial<PrivacySettings>) => {
    setPrivacy((prev) => ({ ...prev, ...patch }));
  }, []);

  const voiceRef = useRef<ReturnType<typeof useVoice> | null>(null);
  const chatRef = useRef<ReturnType<typeof useChat> | null>(null);

  const chat = useChat({
    saveLocally: privacy.saveChatLocally,
    onSpeechOutput: (replyText) => {
      voiceRef.current?.speakResponse(replyText);
    },
  });
  chatRef.current = chat;

  const voice = useVoice({
    onTranscriptComplete: (spokenText) => {
      chatRef.current?.sendMessage(spokenText);
    },
    onInterrupt: () => {
      chatRef.current?.cancelActiveRequest();
    },
    externalStateOverride: chat.errorMessage
      ? 'ERROR'
      : chat.isSending || chat.isStreaming
      ? 'THINKING'
      : null,
  });
  voiceRef.current = voice;

  const deleteAllLocalData = useCallback(() => {
    chat.clearConversation();
    voice.stopListening();
    voice.cancelSpeech();
    setContacts([]);
    setSelectedMood(null);
    setMoodNote('');
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(CONTACTS_STORAGE_KEY);
      window.localStorage.removeItem(MOOD_STORAGE_KEY);
      window.localStorage.removeItem(PRIVACY_STORAGE_KEY);
      window.localStorage.removeItem('rescue_mode_voice_v1');
    }
  }, [chat, setSelectedMood, voice]);

  const assistantState: AssistantState = (() => {
    if (voice.isSpeaking) return 'SPEAKING';
    if (voice.isListening) return 'LISTENING';
    if (chat.isSending || chat.isStreaming) return 'THINKING';
    if (chat.errorMessage || voice.voiceError) return 'ERROR';
    return 'IDLE';
  })();

  return (
    <AppContext.Provider
      value={{
        themeMode,
        setThemeMode,
        isDark,
        toggleTheme,
        privacy,
        updatePrivacy,
        deleteAllLocalData,
        selectedMood,
        setSelectedMood,
        moodNote,
        setMoodNote,
        contacts,
        addContact,
        updateContact,
        deleteContact,
        emergencyResources: DEFAULT_EMERGENCY_RESOURCES,
        chat,
        voice,
        assistantState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
