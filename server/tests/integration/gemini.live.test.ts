// Real Gemini call. Skipped unless AI_API_KEY and AI_MODEL are set (e.g. in your shell).
import 'dotenv/config';
import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../../src/services/ai/gemini.provider';

const live = process.env.AI_API_KEY && process.env.AI_MODEL;

describe.skipIf(!live)('Gemini live', () => {
  const p = () => new GeminiProvider({ apiKey: process.env.AI_API_KEY!, model: process.env.AI_MODEL! });
  const params = { systemInstruction: 'Reply briefly.', messages: [{ role: 'user' as const, content: 'Say hello in one short sentence.' }], maxOutputTokens: 64, temperature: 0.2 };
  it('generates', async () => expect((await p().generate(params)).text.length).toBeGreaterThan(0));
  it('streams', async () => {
    let n = 0;
    for await (const t of p().stream(params)) n += t.length;
    expect(n).toBeGreaterThan(0);
  });
});
