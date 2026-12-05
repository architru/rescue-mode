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
  private apiKey: string;

  constructor(opts: { apiKey: string; model: string }, client?: GeminiClientLike) {
    this.model = opts.model;
    this.apiKey = opts.apiKey;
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

  // Log provider diagnostics only; never log prompts, responses, or credentials.
  private logGeminiError(operation: string, err: unknown): void {
    const details = (err && typeof err === 'object' ? err : {}) as {
      name?: unknown;
      message?: unknown;
      status?: unknown;
      code?: unknown;
    };
    const rawMessage = typeof details.message === 'string'
      ? details.message
      : String(err ?? 'Unknown Gemini error');
    const message = this.apiKey
      ? rawMessage.split(this.apiKey).join('[REDACTED]')
      : rawMessage;

    console.error('[Gemini API error]', {
      operation,
      model: this.model,
      name: details.name,
      status: details.status,
      code: details.code,
      message,
    });
  }

  async generate(p: GenerateParams): Promise<GenerateResult> {
    try {
      const res = await this.client.models.generateContent(this.request(p));
      return {
        text: res.text ?? '',
        usage: { inputTokens: res.usageMetadata?.promptTokenCount, outputTokens: res.usageMetadata?.candidatesTokenCount },
      };
    } catch (err) {
      this.logGeminiError('generate', err);
      throw err;
    }
  }

  async *stream(p: GenerateParams): AsyncIterable<string> {
    try {
      const stream = await this.client.models.generateContentStream(this.request(p));
      for await (const chunk of stream) {
        const t = chunk.text;
        if (t) yield t;
      }
    } catch (err) {
      this.logGeminiError('stream', err);
      throw err;
    }
  }
}
