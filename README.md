# PATHWAY · RESCUE MODE

PATHWAY is the account and entry experience for RESCUE MODE, the existing React + TypeScript support application. The frontend is in `client/`; the Express + TypeScript API is in `server/`.

## Requirements

- Node.js 20+
- PostgreSQL 14+
- A Gemini API key and model ID for AI chat
- A Resend account/API key and verified sender domain for password-reset email

## Local development

### Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Set `DATABASE_URL`, `CLIENT_ORIGIN=http://localhost:5173`, `APP_ORIGIN=http://localhost:5173`, `AI_API_KEY`, and `AI_MODEL` in `server/.env`. For password reset email, set `RESEND_API_KEY` and `MAIL_FROM`. The server creates the PATHWAY account/session/reset tables on startup.

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:5000` in `client/.env`.

## Deployment configuration

### Render backend environment

- `NODE_ENV=production`
- `DATABASE_URL` = the internal connection URL for your Render PostgreSQL database
- `CLIENT_ORIGIN` = exact deployed Vercel origin (include approved preview origins as comma-separated values if needed)
- `APP_ORIGIN` = deployed Vercel URL used in password-reset links
- `AI_API_KEY` and `AI_MODEL` = Gemini credentials (server-side only)
- `RESEND_API_KEY` and `MAIL_FROM` = Resend API key and verified sender address

Use Render PostgreSQL's internal database URL when the API service and database are in the same region. Keep all secrets in Render environment settings; never commit them.

### Vercel frontend environment

- `VITE_API_BASE_URL` = public Render service URL, for example `https://your-service.onrender.com` (no trailing slash)

Redeploy the frontend after changing environment variables. Because the frontend and API may be on separate domains, production authentication cookies use Secure + HttpOnly + SameSite=None. Keep `CLIENT_ORIGIN` restricted to your exact frontend origin(s).

## Authentication behavior

- Email/password registration and sign-in
- Passwords are hashed with Node.js scrypt; raw passwords are never stored
- Random opaque session tokens are stored only as SHA-256 digests in PostgreSQL and sent as HttpOnly cookies
- Sessions expire after 30 days; sign-out and password reset revoke sessions
- Password-reset tokens are random, single-use, stored as digests, and expire after 30 minutes
- Password reset emails are sent through Resend; requests do not reveal whether an email account exists
- Authentication endpoints have rate limiting and validate browser Origin headers
- The app's existing support/chat features remain behind the sign-in gate

## Checks

```bash
cd client && npm install && npm run build
cd ../server && npm install && npm run typecheck && npm test && npm run build
```

The emergency information feature provides information only; it does not contact emergency services.
