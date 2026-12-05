// Future real-time voice adapter (not implemented in v1).
// Browser SpeechRecognition/SpeechSynthesis run in the frontend and send text to /api/chat.
export interface VoiceSessionRequest {
  language?: string;
  voiceStyle?: string;
}
export interface VoiceSession {
  sessionToken: string; // short-lived, never the permanent API key
  expiresAt: string;
}
export interface RealtimeVoiceProvider {
  readonly name: string;
  supportedVoices(): Promise<Array<{ id: string; language: string }>>;
  createSession(req: VoiceSessionRequest): Promise<VoiceSession>;
}
