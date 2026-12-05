import { loadEnv, Env } from '../src/config/env';
import { AIProvider, GenerateParams, GenerateResult } from '../src/services/ai/provider.interface';

export function makeEnv(overrides: Record<string, string> = {}): Env {
  return loadEnv({ NODE_ENV: 'test', AI_API_KEY: 'test-key', AI_MODEL: 'test-model', LOG_LEVEL: 'silent', ...overrides } as NodeJS.ProcessEnv);
}

const abortable = (signal?: AbortSignal) =>
  new Promise<never>((_, reject) => {
    if (signal?.aborted) return reject(new Error('aborted'));
    signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
  });

export class FakeProvider implements AIProvider {
  readonly name = 'fake';
  calls: GenerateParams[] = [];
  constructor(private mode: 'ok' | 'fail' | 'hang' | 'empty' | 'rate' = 'ok', private chunks = ['Hello', ' there']) {}

  async generate(p: GenerateParams): Promise<GenerateResult> {
    this.calls.push(p);
    if (this.mode === 'fail') throw new Error('boom');
    if (this.mode === 'rate') throw Object.assign(new Error('quota'), { status: 429 });
    if (this.mode === 'hang') return abortable(p.signal);
    if (this.mode === 'empty') return { text: '  ' };
    return { text: this.chunks.join('') };
  }

  async *stream(p: GenerateParams): AsyncIterable<string> {
    this.calls.push(p);
    if (this.mode === 'fail') throw new Error('boom');
    if (this.mode === 'empty') return;
    for (const c of this.chunks) yield c;
    if (this.mode === 'hang') await abortable(p.signal);
  }
}

export function parseSse(text: string) {
  return text
    .split('\n\n')
    .filter((b) => b.trim() && !b.startsWith(':'))
    .map((b) => {
      const ev = /^event: (.*)$/m.exec(b)?.[1];
      const data = JSON.parse(/^data: (.*)$/m.exec(b)![1]);
      return { event: ev, data };
    });
}
