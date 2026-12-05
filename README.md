# RESCUE MODE

RESCUE MODE is a React + TypeScript frontend with an Express + TypeScript backend using Google Gemini through a server-side provider.

## Project layout

After extracting `rescue-mode-source.zip`, the project contains:

- `client/` — React, TypeScript and Vite frontend
- `server/` — Express and TypeScript API

## Requirements

- Node.js 20 or newer
- npm
- A Gemini API key and a current Gemini model ID for AI chat

## Run locally

### 1. Start the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env`, then set `AI_API_KEY` and `AI_MODEL` in `server/.env`. Keep this file private; never commit it or put the key in the frontend.

```bash
npm run dev
```

The backend runs at `http://localhost:5000` by default.

### 2. Start the frontend

In a second terminal:

```bash
cd client
npm install
```

Copy `.env.example` to `.env`. The default API URL is `http://localhost:5000`.

```bash
npm run dev
```

Vite prints the local frontend URL (usually `http://localhost:5173`).

## Checks

Backend:

```bash
cd server
npm run typecheck
npm test
npm run build
```

Frontend:

```bash
cd client
npm run build
```

The source has not yet been verified with a full dependency install and live Gemini integration in this environment. Run the checks above after installing dependencies.

## Important notes

- Do not add `.env`, API keys, tokens, `node_modules/`, or build output to Git.
- The Gemini key belongs only in `server/.env`.
- Browser voice support varies; typed chat remains available.
- Conversation persistence and the real-time voice session endpoint are not implemented in this version.
- The emergency information feature provides information only; it does not contact emergency services.
