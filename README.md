# RESCUE MODE

RESCUE MODE is an AI-assisted support chatbot project with a React + TypeScript frontend and an Express + TypeScript backend using Google Gemini.

## Source bundle

The complete combined source bundle is being prepared separately. It contains the `client/` and `server/` projects, example environment files, tests, and setup instructions.

## Requirements

- Node.js 20 or newer
- npm
- A Gemini API key and current Gemini model ID for AI chat

## Security

Keep the Gemini API key only in `server/.env`. Never commit `.env` files, API keys, access tokens, or credentials. The frontend must use only `VITE_API_BASE_URL`; never place an AI provider key in a `VITE_*` variable.

## Project status

The project source still needs its dependency-installed build and live Gemini integration checks. See the source bundle's README files for the exact commands and implementation notes.