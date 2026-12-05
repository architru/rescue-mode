import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { FakeProvider, makeEnv } from './helpers';

describe('health', () => {
  it('returns ok', async () => {
    const res = await request(createApp({ env: makeEnv(), aiProvider: new FakeProvider() })).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.aiConfigured).toBe(true);
  });
  it('unknown route gives JSON 404', async () => {
    const res = await request(createApp({ env: makeEnv(), aiProvider: null })).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.requestId).toBeTruthy();
  });
});

// A missing Gemini key must not prevent the API from starting; health should
// report the unavailable AI configuration and chat should return a clear 503.
describe('unconfigured startup', () => {
  it('allows health checks without Gemini credentials', async () => {
    const env = makeEnv({ AI_API_KEY: '', AI_MODEL: '' });
    const app = createApp({ env, aiProvider: null });
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: 'ok', aiConfigured: false });

    const chat = await request(app).post('/api/chat').send({ message: 'Hello', history: [] });
    expect(chat.status).toBe(503);
    expect(chat.body.error.code).toBe('AI_NOT_CONFIGURED');
  });
});
