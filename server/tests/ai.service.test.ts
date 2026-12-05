import { describe, expect, it } from 'vitest';
import { AIService } from '../src/services/ai/ai.service';
import { GeminiProvider, GeminiClientLike } from '../src/services/ai/gemini.provider';
import { SafetyService } from '../src/services/safety/safety.service';
import { FakeProvider } from './helpers';

const cfg = { timeoutMs: 1000, maxOutputTokens: 100, temperature: 0.5 };
const msgs = [{ role: 'user' as const, content: 'hi' }];

describe('AIService cancellation', () => {
  it('cancels a hanging stream when the client aborts', async () => {
    const svc = new AIService(new FakeProvider('hang'), cfg, new SafetyService());
    const ac = new AbortController();
    const got: string[] = [];
    const run = (async () => {
      for await (const t of svc.chatStream({ messages: msgs, safetyLevel: 'none', signal: ac.signal })) {
        got.push(t);
        ac.abort();
      }
    })();
    await expect(run).rejects.toMatchObject({ code: 'CLIENT_CANCELLED' });
    expect(got.length).toBeGreaterThan(0);
  });

  it('cancels a hanging chat when already aborted', async () => {
    const svc = new AIService(new FakeProvider('hang'), cfg, new SafetyService());
    const ac = new AbortController();
    ac.abort();
    await expect(svc.chat({ messages: msgs, safetyLevel: 'none', signal: ac.signal })).rejects.toMatchObject({ code: 'CLIENT_CANCELLED' });
  });
});

describe('GeminiProvider (mocked SDK client)', () => {
  it('maps roles, passes system instruction, and returns text', async () => {
    let seen: any;
    const client: GeminiClientLike = {
      models: {
        generateContent: async (args) => {
          seen = args;
          return { text: 'hi!', usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } };
        },
        generateContentStream: async () =>
          (async function* () {
            yield { text: 'a' };
            yield { text: undefined };
            yield { text: 'b' };
          })(),
      },
    };
    const p = new GeminiProvider({ apiKey: 'k', model: 'm' }, client);
    const r = await p.generate({ systemInstruction: 'SYS', messages: [{ role: 'user', content: 'q' }, { role: 'assistant', content: 'a' }], maxOutputTokens: 10, temperature: 0.1 });
    expect(r.text).toBe('hi!');
    expect(r.usage).toEqual({ inputTokens: 3, outputTokens: 2 });
    expect(seen.model).toBe('m');
    expect(seen.contents.map((c: any) => c.role)).toEqual(['user', 'model']);
    expect(seen.config.systemInstruction).toBe('SYS');
    const out: string[] = [];
    for await (const t of p.stream({ systemInstruction: 'S', messages: [], maxOutputTokens: 1, temperature: 0 })) out.push(t);
    expect(out).toEqual(['a', 'b']);
  });
});
