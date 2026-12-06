import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { EnvError, loadEnv } from '../src/config/env';
import { SafetyService } from '../src/services/safety/safety.service';
import { EmergencyService } from '../src/services/emergency/emergency.service';
import { FakeProvider, makeEnv } from './helpers';

const app = () => createApp({ env: makeEnv(), aiProvider: new FakeProvider() });

describe('mood', () => {
  it('accepts supported values and the "not-sure" alias', async () => {
    for (const mood of ['happy', 'calm', 'stressed', 'sad', 'confused', 'overwhelmed', 'unsure', 'not-sure']) {
      const res = await request(app()).post('/api/mood').send({ mood, label: 'x', timestamp: 1 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(typeof res.body.message).toBe('string');
    }
  });
  it('rejects unknown moods', async () => {
    const res = await request(app()).post('/api/mood').send({ mood: 'angry' });
    expect(res.status).toBe(400);
  });
});

describe('conversations', () => {
  it('honestly reports not configured', async () => {
    const g = await request(app()).get('/api/conversations');
    expect(g.status).toBe(501);
    expect(g.body.error.code).toBe('NOT_CONFIGURED');
    expect((await request(app()).delete('/api/conversations/abc')).status).toBe(501);
  });
});

describe('safety service', () => {
  const s = new SafetyService();
  it('detects urgent, elevated and none', () => {
    expect(s.assess('I want to kill myself')).toBe('urgent');
    expect(s.assess('मुझे आत्महत्या के ख्याल आ रहे हैं')).toBe('urgent');
    expect(s.assess('I feel hopeless')).toBe('elevated');
    expect(s.assess('Explain photosynthesis')).toBe('none');
  });
  it('keeps care for follow-ups after an urgent message', () => {
    expect(s.assess('ok', [{ role: 'user', content: 'I want to die' }])).toBe('elevated');
  });
  it('never says help was dispatched', () => {
    expect(s.guidance('urgent')).toContain('Never say or imply');
  });
});

describe('emergency service', () => {
  it('reports unconfigured regions clearly', () => {
    const info = new EmergencyService().getInfo('ZZ');
    expect(info.configured).toBe(false);
    expect(info.entries).toEqual([]);
    expect(info.disclaimer).toContain('does not contact');
  });
});

describe('environment', () => {
  it('allows startup without AI credentials so health checks remain available', () => {
    const withoutKey = loadEnv({ AI_MODEL: 'm' } as NodeJS.ProcessEnv);
    expect(withoutKey.AI_API_KEY).toBe('');
    expect(withoutKey.AI_MODEL).toBe('m');

    const withoutModel = loadEnv({ AI_API_KEY: 'k' } as NodeJS.ProcessEnv);
    expect(withoutModel.AI_API_KEY).toBe('k');
    expect(withoutModel.AI_MODEL).toBe('');
  });
  it('rejects invalid values', () => {
    expect(() => loadEnv({ AI_API_KEY: 'k', AI_MODEL: 'm', PORT: 'abc' } as NodeJS.ProcessEnv)).toThrow(EnvError);
  });
});

describe('rate limiting', () => {
  it('returns 429 JSON after the chat limit', async () => {
    const a = createApp({ env: makeEnv({ CHAT_RATE_LIMIT_MAX: '2' }), aiProvider: new FakeProvider() });
    await request(a).post('/api/chat').send({ message: 'a' });
    await request(a).post('/api/chat').send({ message: 'b' });
    const res = await request(a).post('/api/chat').send({ message: 'c' });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('cors and security headers', () => {
  it('allows the configured origin only and sets helmet headers', async () => {
    const ok = await request(app()).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const bad = await request(app()).get('/api/health').set('Origin', 'http://evil.example');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
    expect(ok.headers['x-content-type-options']).toBe('nosniff');
  });
});
