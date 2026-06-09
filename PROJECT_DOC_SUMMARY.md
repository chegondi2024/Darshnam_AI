# Darshanam AI — Project Summary

Summary
-------
Darshanam AI is a production-grade, AI-powered pilgrimage intelligence platform providing live crowd monitoring, route guidance, wait-time forecasting, and voice-assist features for major pilgrimage hubs.

Quick start
-----------
Prerequisites: Node 18+, npm, (optional) Python for some RAG scripts.

Install dependencies (frontend):

```bash
npm install
```

Run frontend (dev):

```bash
npm run dev
```

Run backend (dev):

```bash
cd server
npm install
npm start
```

Useful scripts
--------------
- Frontend dev: `npm run dev`
- Build: `npm run build`
- Preview: `npm run preview`
- Server start: `node server/index.js` (or `npm --prefix server start`)

Project structure (high level)
------------------------------
- `src/` — React SPA (components, assets, services)
- `server/` — Express backend (APIs used by the frontend)
- `rag/` — RAG helper scripts and embeddings utilities
- `public/` — static assets
- `scripts/`, `scratch/` — build/dev utilities and helpers

Where to look next
------------------
- Developer notes and deep documentation: [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)
- Main README: [README.md](README.md)
- Global modal: the Darshan Advisor component is at `src/components/DarshanAdvisor.jsx` and is opened by a global event `darshan:open-advisor`.

Environment
-----------
- Configure environment variables using the provided `.env.template`.
- Frontend expects `VITE_API_URL` to point to the backend (optional; app will attempt relative `/api` fallback).

Contributing
------------
- Follow existing code style in `src/` (React + Tailwind).
- Add small, focused PRs and include testing where applicable.

If you'd like, I can expand this into a longer developer README with diagrams, API endpoints list, and local debug tips.
