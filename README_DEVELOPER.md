# Darshanam AI — Developer README

**Purpose**: This document is a concise, developer-focused guide to the repository: how pieces fit together, key APIs to call, environment variables, and quick debug tips.

Overview
--------
Darshanam AI is a React + Vite frontend with an Express backend (under `server/`) that provides AI-powered endpoints and local rule-based logic for pilgrimage hubs.

Architecture (high-level)
-------------------------
Frontend (SPA)
- `src/` — React components, services, and app entry points.
- `public/` — static assets.

Backend
- `server/index.js` — Express app entry; mounts routes under `/api`.
- `server/routes/aiRoutes.js` — AI & mission routes (local rules, AI proxies, streaming, helpers).
- `server/data/` — static JSON knowledge files used by local rules.

Mermaid diagram (conceptual)

```mermaid
flowchart LR
  Browser -->|/api| Frontend
  Frontend -->|fetch /api/ai/*| Backend[Express server]
  Backend -->|reads| DB[(Postgres)]
  Backend -->|calls| LLMs[(Gemini / Groq / Samba)]
  Backend -->|reads| DataFiles[(templeKnowledge.json)]
```

Key endpoints (examples)
------------------------
- POST `/api/ai/chat` — general chat / intent. Body: `{ prompt, context, history, sector }`. Returns LLM/local-rule result.
- POST `/api/ai/local` — local intent classifier & rule matcher. Body: `{ prompt, sector }`.
- GET `/api/ai/darshan-advice?sector=tirupati` — returns concise darshan guidance (note: sometimes returns a plain string as `advice`).
- POST `/api/ai/stream` — streaming assistant (see `server/STREAMING_DEV.md` for test patterns).
- POST `/api/ai/voice` — voice wrapper that proxies to `/api/ai/local`.
- GET `/api/ai/recommend-pois?sector=tirupati` — returns POI suggestions.

Example curl for `darshan-advice`:

```bash
curl 'http://localhost:5000/api/ai/darshan-advice?sector=tirupati'
```

Important files to inspect
--------------------------
- `src/components/DarshanAdvisor.jsx` — UI modal for Darshan Advisor. It fetches `/api/ai/darshan-advice` and renders `advice` (can be a string or object).
- `server/routes/aiRoutes.js` — many AI helper endpoints and local-rule NLU (`matchLocalRule`).
- `server/STREAMING_DEV.md` — examples for testing streaming endpoints.

Environment variables
---------------------
Key variables (see `.env.template`):
- `VITE_API_URL` — frontend API base (defaults to relative `/api` if not set).
- `VITE_GROQ_API_KEY`, `VITE_SAMBANOVA_API_KEY`, `OPENAI_API_KEY`, `GEMINI_KEY` — optional LLM provider keys used by server.
- `DATABASE_URL` / `DB_*` — Postgres connection details if using persistence.

Run locally
-----------
1. Install dependencies (repo root):

```bash
npm install
```

2. Start backend (in a separate shell):

```bash
cd server
npm install
npm start
# or from repo root: npm --prefix server start
```

3. Start frontend:

```bash
npm run dev
```

4. Open `http://localhost:5173` (or the port Vite prints) and exercise the UI.

Developer tips & debugging
--------------------------
- If the Darshan Advisor shows "No advice available": open DevTools Network panel and inspect requests to `/api/ai/darshan-advice` — the server may return plain text (HTML) when the request is routed to the frontend dev server instead of the backend. Ensure `VITE_API_URL` or proxy is configured correctly.
- Quickly open the advisor from the browser console:

```js
window.dispatchEvent(new CustomEvent('darshan:open-advisor', { detail: 'tirupati' }));
```

- Local troubleshooting for streaming endpoints: see `server/STREAMING_DEV.md` for curl and PowerShell examples.

Testing
-------
- Unit tests: `npm run test` (uses Vitest)
- Manual API checks: `node server/scripts/post-json.js` and `server/scripts/test-stream.js` for streaming endpoints.

Contributing notes
------------------
- Keep frontend changes isolated to `src/components` and `src/services`.
- When adding new AI routes, prefer adding a local-rule check in `matchLocalRule` to save LLM calls for trivial intents.

Appendix — Known gotchas
------------------------
- The frontend's `DarshanAdvisor` expects `advice` to sometimes be an object with `summary`, but the backend historically returns a plain string. UI now handles both, but if you see blank summaries, inspect `server/routes/aiRoutes.js` `/darshan-advice` implementation.

Questions or next steps
----------------------
I can:
- Expand this into a full `DEVELOPER.md` with endpoint request/response schemas.
- Generate a Postman collection for the key API endpoints.
- Add VS Code launch tasks to run frontend + backend concurrently.
