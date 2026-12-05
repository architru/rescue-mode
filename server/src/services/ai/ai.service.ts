import { buildSystemInstruction } from '../../config/aiConfig.js';
import { ChatTurn, SafetyLevel } from '../../types/index.js';
import { AppError, mapProviderError } from '../../utils/errors.js';
import { SafetyService } from '../safety/safety.service.js';
import { AIProvider, GenerateParams } from './provider.interface.js';

export interface AIServiceConfig {
  timeoutMs: number;
  maxOutputTokens: number;
  temperature: number;
}

export interface ChatParams {
  messages: ChatTurn[];
  safetyLevel: SafetyLevel;
  signal?: AbortSignal;
}

export class AIService {
  constructor(
    private provider: AIProvider | null,
    private cfg: AIServiceConfig,
    private safety: SafetyService,
  ) {}

  isConfigured(): boolean {
    return this.provider !== null;
  }

  get providerName(): string | null {
    return this.provider?.name ?? null;
  }

  assertConfigured(): AIProvider {
    if (!this.provider) throw new AppError('AI_NOT_CONFIGURED', 'The assistant is not configured on this server.', 503);
    return this.provider;
  }

  private params(p: ChatParams, signal: AbortSignal): GenerateParams {
    return {
      systemInstruction: buildSystemInstruction(this.safety.guidance(p.safetyLevel)),
      messages: p.messages,
      maxOutputTokens: this.cfg.maxOutputTokens,
      temperature: this.cfg.temperature,
      signal,
    };
  }

  private scope(external?: AbortSignal) {
    const controller = new AbortController();
    let timedOut = false;
    let timer: NodeJS.Timeout | undefined;
    const clear = () => timer && clearTimeout(timer);
    const arm = () => {
      clear();
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, this.cfg.timeoutMs);
    };
    const onExternal = () => controller.abort();
    if (external) {
      if (external.aborted) controller.abort();
      else external.addEventListener('abort', onExternal, { once: true });
    }
    const aborted = new Promise<never>((_, reject) => {
      if (controller.signal.aborted) return reject(new Error('aborted'));
      controller.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
    });
    aborted.catch(() => undefined);
    return {
      signal: controller.signal,
      aborted,
      arm,
      dispose: () => {
        clear();
        external?.removeEventListener('abort', onExternal);
      },
      translate: (err: unknown): AppError => {
        if (err instanceof AppError) return err;
        if (timedOut) return new AppError('REQUEST_TIMEOUT', 'The assistant took too long to respond.', 504);
        if (external?.aborted) return new AppError('CLIENT_CANCELLED', 'The request was cancelled.', 499);
        return mapProviderError(err);
      },
    };
  }

  async chat(p: ChatParams): Promise<{ text: string; usage?: { inputTokens?: number; outputTokens?: number } }> {
    const provider = this.assertConfigured();
    const s = this.scope(p.signal);
    s.arm();
    try {
      const r = await Promise.race([provider.generate(this.params(p, s.signal)), s.aborted]);
      const text = r.text.trim();
      if (!text) throw new AppError('AI_EMPTY_RESPONSE', 'The assistant could not produce a response. Please try rephrasing.', 502);
      return { text, usage: r.usage };
    } catch (err) {
      throw s.translate(err);
    } finally {
      s.dispose();
    }
  }

  // Idle timeout: the timer resets on every chunk.
  async *chatStream(p: ChatParams): AsyncGenerator<string> {
    const provider = this.assertConfigured();
    const s = this.scope(p.signal);
    s.arm();
    const it = provider.stream(this.params(p, s.signal))[Symbol.asyncIterator]();
    let produced = false;
    try {
      for (;;) {
        const next = await Promise.race([it.next(), s.aborted]);
        if (next.done) break;
        s.arm();
        if (next.value) {
          produced = true;
          yield next.value;
        }
      }
      if (!produced) throw new AppError('AI_EMPTY_RESPONSE', 'The assistant could not produce a response. Please try rephrasing.', 502);
    } catch (err) {
      throw s.translate(err);
    } finally {
      s.dispose();
      Promise.resolve(it.return?.()).catch(() => undefined);
    }
  }
}
