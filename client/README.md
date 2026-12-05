# RESCUE MODE — Frontend

Responsive React + TypeScript + Vite frontend for RESCUE MODE. It connects to the Express/TypeScript backend; AI provider credentials must remain on the server.

## Requirements

- Node.js 20.19+ or 22.12+ (recommended for Vite 6)
- npm
- The RESCUE MODE backend running separately

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set the backend URL:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Backend endpoints used

- `GET /api/health`
- `POST /api/chat`
- `POST /api/chat/stream` (falls back to `/api/chat` only when streaming is unavailable with HTTP 404/501)
- `POST /api/mood`

The mood endpoint receives the backend's supported lowercase mood IDs: `happy`, `calm`, `stressed`, `sad`, `confused`, `overwhelmed`, and `unsure`.

## Voice and privacy

Speech recognition and speech synthesis depend on browser support. Typed chat remains available when speech recognition is unavailable. Microphone access is requested only after the user activates voice/listening features; use HTTPS or localhost for browser microphone permissions.

Mood sharing is disabled by default and can be enabled in the app's privacy settings. Chat history is stored locally only according to the app's local-chat setting. No AI API key belongs in this frontend or in a `VITE_*` variable.
