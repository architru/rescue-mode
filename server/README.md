# Rescue Mode Server

Express + TypeScript backend for Rescue Mode. Real generative AI via Google Gemini (`@google/genai`), behind a provider interface so another provider can be added later.

> **Status:** written but **not yet run**. The build environment had no network access, so `npm install`, `npm test` and `npm run typecheck` still need to be run on your machine. Nothing here has been verified against the live Gemini API.

## Setup
```bash
cd server
npm install
cp .env.example .env     # then fill AI_API_KEY and AI_MODEL
npm run dev              # http://localhost:5000
```
`AI_MODEL` is intentionally not hardcoded: put a current Gemini model id from Google's docs. The server refuses to start if `AI_API_KEY` or `AI_MODEL` is missing or invalid.

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with reload |
| `npm run build` / `npm start` | Compile to `dist/` and run |
| `npm run typecheck` | TypeScript check |
| `npm test` | Mocked unit and HTTP tests (no key needed) |
| `npm run test:integration` | Real Gemini calls; needs `AI_API_KEY` + `AI_MODEL` in env/.env, skipped otherwise |

## Environment
See `.env.example`. Required: `AI_API_KEY`, `AI_MODEL`. `CLIENT_ORIGIN` accepts a comma-separated allowlist.

## API
Errors always look like `{ "error": { "code", "message", "requestId", "details?" } }`.

**GET /api/health** -> `{ "status": "ok", "aiConfigured": true }`

**POST /api/chat**
```json
{ "conversationId": "optional", "message": "Hello", "history": [{"role":"user","content":"..."}], "country": "IN" }
```
-> `{ "conversationId", "message": {"role":"assistant","content":"..."}, "requestId", "safety?" }`
- `history` accepts only `user`/`assistant` roles (max 100 items, 4000 chars each). The server keeps the last `MAX_HISTORY_MESSAGES` within `MAX_CONTEXT_CHARS`, and drops the current message if the client also put it at the end of history.
- `country` (optional, 2 letters) only filters emergency info; location is never inferred.
- `safety` appears only when the screen flags distress: `{ level: "elevated"|"urgent", notice, emergency: { configured, entries[], disclaimer } }`. It is a care signal, not a diagnosis.

**POST /api/chat/stream** (Server-Sent Events, `text/event-stream`)
```
event: start     data: {"type":"start","conversationId":"...","requestId":"...","safety?":{...}}
event: delta     data: {"type":"delta","text":"..."}            (repeated)
event: complete  data: {"type":"complete","conversationId":"...","requestId":"..."}
event: error     data: {"type":"error","code":"...","message":"Stream error: ...","requestId":"..."}
```
Exactly one `complete` or `error` ends the stream (none if the client disconnected). Config errors before streaming starts return normal JSON errors. Disconnecting aborts the upstream Gemini request. The timeout is an idle timeout (`AI_TIMEOUT_MS` between chunks).

**POST /api/mood** `{ "mood": "stressed" }` -> `{ "success": true, "message": "..." }`. Values: happy, calm, stressed, sad, confused, overwhelmed, unsure (`not-sure` accepted as alias). Extra fields are ignored. Nothing is stored.

**GET /api/conversations**, **DELETE /api/conversations/:id** -> `501 NOT_CONFIGURED` (history stays on the device).

**GET /api/emergency?country=IN** -> configured helplines (information only; the backend never contacts anyone). **POST /api/voice/session** -> `501` (reserved for a future real-time voice provider; see `services/voice/`).

## Safety and privacy
Message content is never logged (only request id, status, timing, token counts). No conversations or audio are stored. Safety combines a fast pattern screen with safety behaviour in the trusted system instruction, so the model also handles distress the patterns miss. Default helplines (112, 14416, 911, 988) were copied from your React app: verify them, or override with `EMERGENCY_INFO_JSON`.

## Needs external credentials/services
Gemini API key and model id (required). Real-time voice and persistent storage are not implemented.

## Deployment
Any Node 20+ host: `npm ci && npm run build && npm start` with env vars set in the host dashboard (never commit `.env`). Put it behind HTTPS, set `CLIENT_ORIGIN` to your real frontend origin, set `TRUST_PROXY=1` behind one proxy, and disable proxy buffering for SSE (`X-Accel-Buffering: no` is already sent). Rate limits are per instance (in-memory); use a shared store if you scale out.
