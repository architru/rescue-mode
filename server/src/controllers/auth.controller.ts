import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Request, RequestHandler, Response } from 'express';
import type { Pool } from 'pg';
import type { Env } from '../config/env.js';

const scrypt = promisify(scryptCallback) as (password: string, salt: string, keylen: number) => Promise<Buffer>;
const SESSION_COOKIE = 'pathway_session';
const SESSION_DAYS = 30;

function digest(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, expectedHex] = stored.split(':');
  if (scheme !== 'scrypt' || !salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function cookieOptions(env: Env) {
  const secure = env.NODE_ENV === 'production';
  return { httpOnly: true, secure, sameSite: secure ? 'none' as const : 'lax' as const, path: '/', maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 };
}

function readCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return undefined;
}

function publicUser(row: any) {
  return { id: row.id, name: row.name, email: row.email, locality: row.locality || 'Kota, Rajasthan' };
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>): RequestHandler {
  return (req, res, next) => { void handler(req, res).catch(next); };
}

function unavailable(res: Response) {
  res.status(503).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'Account services are not configured yet. Please try again later.' } });
}

function trustedOrigin(env: Env): RequestHandler {
  const allowed = [env.CLIENT_ORIGIN, env.APP_ORIGIN].flatMap((v) => v.split(',')).map((v) => v.trim()).filter(Boolean);
  return (req, res, next) => {
    const origin = req.get('origin');
    if (origin && !allowed.includes(origin)) {
      res.status(403).json({ error: { code: 'ORIGIN_NOT_ALLOWED', message: 'This request origin is not allowed.' } });
      return;
    }
    next();
  };
}

async function createSession(pool: Pool, env: Env, userId: string, res: Response) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await pool.query('INSERT INTO pathway_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)', [userId, digest(token), expiresAt]);
  res.cookie(SESSION_COOKIE, token, cookieOptions(env));
}

async function sendResetEmail(env: Env, email: string, token: string): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return false;
  const link = `${env.APP_ORIGIN.replace(/\/+$/, '')}/auth?mode=reset&token=${encodeURIComponent(token)}`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [email],
      subject: 'Reset your PATHWAY password',
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#20312f"><h2>Reset your PATHWAY password</h2><p>We received a request to reset your password. This link expires in 30 minutes.</p><p><a href="${link}" style="display:inline-block;padding:12px 18px;background:#248f7f;color:white;text-decoration:none;border-radius:10px">Choose a new password</a></p><p>If you did not request this, you can ignore this email.</p></div>`,
    }),
  });
  return response.ok;
}

export async function ensureAuthSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pathway_users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(80) NOT NULL,
      email VARCHAR(254) NOT NULL,
      password_hash TEXT NOT NULL,
      locality VARCHAR(120) NOT NULL DEFAULT 'Kota, Rajasthan',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS pathway_users_email_lower_idx ON pathway_users (LOWER(email));
    CREATE TABLE IF NOT EXISTS pathway_sessions (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES pathway_users(id) ON DELETE CASCADE,
      token_hash CHAR(64) NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS pathway_sessions_expiry_idx ON pathway_sessions (expires_at);
    CREATE TABLE IF NOT EXISTS pathway_password_resets (
      id BIGSERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES pathway_users(id) ON DELETE CASCADE,
      token_hash CHAR(64) NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export function authController(pool: Pool | null, env: Env) {
  const originGuard = trustedOrigin(env);
  const register: RequestHandler[] = [originGuard, asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const locality = String(req.body?.locality || 'Kota, Rajasthan').trim().slice(0, 120);
    if (name.length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 10 || password.length > 128) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter a name, valid email, and password of at least 10 characters.' } });
      return;
    }
    try {
      const passwordHash = await hashPassword(password);
      const result = await db.query('INSERT INTO pathway_users (name, email, password_hash, locality) VALUES ($1, $2, $3, $4) RETURNING id, name, email, locality', [name, email, passwordHash, locality || 'Kota, Rajasthan']);
      await createSession(db, env, result.rows[0].id, res);
      res.status(201).json({ user: publicUser(result.rows[0]) });
    } catch (error: any) {
      if (error?.code === '23505') {
        res.status(409).json({ error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists. Sign in instead.' } });
        return;
      }
      throw error;
    }
  })];

  const login: RequestHandler[] = [originGuard, asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password || email.length > 254 || password.length > 128) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter your email and password.' } });
      return;
    }
    const result = await db.query('SELECT id, name, email, locality, password_hash FROM pathway_users WHERE LOWER(email) = $1 LIMIT 1', [email]);
    const user = result.rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' } });
      return;
    }
    await createSession(db, env, user.id, res);
    res.json({ user: publicUser(user) });
  })];

  const me: RequestHandler = asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const token = readCookie(req, SESSION_COOKIE);
    if (!token) { res.status(200).json({ user: null }); return; }
    const result = await db.query(
      'SELECT u.id, u.name, u.email, u.locality FROM pathway_sessions s JOIN pathway_users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > NOW() LIMIT 1',
      [digest(token)]
    );
    if (!result.rows[0]) {
      res.clearCookie(SESSION_COOKIE, { path: '/' });
      res.status(200).json({ user: null });
      return;
    }
    res.json({ user: publicUser(result.rows[0]) });
  });

  const logout: RequestHandler[] = [originGuard, asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const token = readCookie(req, SESSION_COOKIE);
    if (token) await db.query('DELETE FROM pathway_sessions WHERE token_hash = $1', [digest(token)]);
    res.clearCookie(SESSION_COOKIE, { path: '/', httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax' });
    res.json({ ok: true });
  })];

  const forgotPassword: RequestHandler[] = [originGuard, asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Enter a valid email address.' } });
      return;
    }
    const result = await db.query('SELECT id FROM pathway_users WHERE LOWER(email) = $1 LIMIT 1', [email]);
    if (result.rows[0]) {
      const token = randomBytes(32).toString('base64url');
      await db.query('DELETE FROM pathway_password_resets WHERE user_id = $1', [result.rows[0].id]);
      await db.query('INSERT INTO pathway_password_resets (user_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'30 minutes\')', [result.rows[0].id, digest(token)]);
      await sendResetEmail(env, email, token);
    }
    res.json({ ok: true, message: 'If an account exists for that email and email delivery is configured, a reset link will arrive shortly.' });
  })];

  const resetPassword: RequestHandler[] = [originGuard, asyncRoute(async (req, res) => {
    if (!pool) { unavailable(res); return; }
    const db = pool;
    const token = String(req.body?.token || '');
    const password = String(req.body?.password || '');
    if (token.length < 20 || token.length > 200 || password.length < 10 || password.length > 128) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'The reset link or new password is invalid. Passwords must be at least 10 characters.' } });
      return;
    }
    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const found = await client.query('SELECT user_id FROM pathway_password_resets WHERE token_hash = $1 AND expires_at > NOW() FOR UPDATE', [digest(token)]);
      if (!found.rows[0]) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: { code: 'RESET_LINK_INVALID', message: 'This reset link is invalid or has expired. Request a new one.' } });
        return;
      }
      const userId = found.rows[0].user_id;
      await client.query('UPDATE pathway_users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [await hashPassword(password), userId]);
      await client.query('DELETE FROM pathway_sessions WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM pathway_password_resets WHERE user_id = $1', [userId]);
      await client.query('COMMIT');
      res.clearCookie(SESSION_COOKIE, { path: '/', httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax' });
      res.json({ ok: true, message: 'Password updated. You can now sign in.' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  })];

  return { register, login, me, logout, forgotPassword, resetPassword };
}
