import { GoogleGenAI } from '@google/genai';
import { AIProvider, GenerateParams, GenerateResult } from './provider.interface.js';

// Minimal surface of the SDK we use; lets tests inject a fake client.
export interface GeminiClientLike {
  models: {
    generateContent(args: unknown): Promise<{ text?: string; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } }>;
    generateContentStream(args: unknown): Promise<AsyncIterable<{ text?: string }>>;
  };
}

export class GeminiProvider implements AIProvider {
  readonly name = 'gemini';
  private client: GeminiClientLike;
  private model: string;

  constructor(opts: { apiKey: string; model: string }, client?: GeminiClientLike) {
    this.model = opts.model;
    this.client = client ?? (new GoogleGenAI({ apiKey: opts.apiKey }) as unknown as GeminiClientLike);
  }

  private request(p: GenerateParams) {
    // Gemini uses the role "model" for assistant turns.
    const contents = p.messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    return {
      model: this.model,
      contents,
      config: {
        systemInstruction: p.systemInstruction,
        maxOutputTokens: p.maxOutputTokens,
        temperature: p.temperature,
        abortSignal: p.signal,
      },
    };
  }

  async generate(p: GenerateParams): Promise<GenerateResult> {
    const res = await this.client.models.generateContent(this.request(p));
    return {
      text: res.text ?? '',
      usage: { inputTokens: res.usageMetadata?.promptTokenCount, outputTokens: res.usageMetadata?.candidatesTokenCount },
    };
  }

  async *stream(p: GenerateParams): AsyncIterable<string> {
    const stream = await this.client.models.generateContentStream(this.request(p));
    for await (const chunk of stream) {
      const t = chunk.text;
      if (t) yield t;
    }
  }
}
