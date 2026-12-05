export type AssistantState = 'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING' | 'ERROR';

export type ThemeMode = 'light' | 'dark' | 'system';

export type VoiceStyle = 'Soft and Calm' | 'Friendly and Conversational' | 'Clear and Neutral';

export type SupportedLanguage = 'en-US' | 'hi-IN';

export type VoiceMode = 'push-to-talk' | 'hands-free';

export type MoodId =
  | 'happy'
  | 'calm'
  | 'stressed'
  | 'sad'
  | 'confused'
  | 'overwhelmed'
  | 'unsure';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'sending' | 'streaming' | 'sent' | 'error';
  requestId?: string;
}

export interface ChatRequestPayload {
  conversationId?: string;
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface ChatResponsePayload {
  conversationId: string;
  message: {
    role: 'assistant';
    content: string;
  };
  requestId?: string;
}

export interface StreamEventData {
  type?: 'start' | 'delta' | 'token' | 'done' | 'complete' | 'error' | 'meta';
  delta?: string;
  text?: string;
  content?: string;
  conversationId?: string;
  requestId?: string;
  error?: string;
}

export interface HealthResponse {
  status: string;
  timestamp?: string;
  aiConfigured?: boolean;
}

export interface MoodPayload {
  mood: MoodId;
}

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
}

export interface EmergencyResource {
  id: string;
  title: string;
  subtitle: string;
  phone: string;
  notes: string;
}

export interface VoiceSettings {
  voiceURI: string;
  voiceStyle: VoiceStyle;
  language: SupportedLanguage;
  rate: number;
  volume: number;
  autoPlaySpeech: boolean;
  mode: VoiceMode;
}

export interface PrivacySettings {
  shareMoodWithBackend: boolean;
  saveChatLocally: boolean;
}
