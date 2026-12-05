import { ChatTurn } from '../../types/index.js';

export interface GenerateParams {
  systemInstruction: string;
  messages: ChatTurn[];
  maxOutputTokens: number;
  temperature: number;
  signal?: AbortSignal;
}

export interface GenerateResult {
  text: string;
  usage?: { inputTokens?: number; outputTokens?: number };
}

export interface AIProvider {
  readonly name: string;
  generate(params: GenerateParams): Promise<GenerateResult>;
  stream(params: GenerateParams): AsyncIterable<string>;
}
