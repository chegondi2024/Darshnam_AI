Siri Shortcuts — Quick Integration Guide

Goal

Allow iOS users to trigger playback of local audio files hosted by this app using Siri Shortcuts. This guide shows two simple approaches:

1) Siri Shortcut calls a direct audio URL (best for single-track playback)
2) Siri Shortcut calls the app API to search & play by name (best for voice commands)

Prerequisites

- Your app is hosted at a reachable URL (e.g., https://example.com) or you expose your dev machine via ngrok.
- Server exposes `/audio/<filename>` static files (already implemented), `/api/audio/play?name=` (already implemented), and `/api/stt/transcribe` (already implemented).
- The server has a valid `OPENAI_API_KEY` in its environment so Whisper can transcribe uploaded audio.

Voice transcription pipeline

- The browser voice controller now prefers the server Whisper endpoint at `/api/stt/transcribe`.
- If the server is unavailable or the key is missing, the app falls back to the Groq transcription path.
- Browser-native audio constraints are already enabled via `noiseSuppression`, `echoCancellation`, and `autoGainControl` in the voice controller.

Option A — Direct audio URL (simple)

1. Open Shortcuts app on iPhone.
2. Create new shortcut: Add action → URL. Set URL to the direct audio file, e.g.:
   https://your-host.example.com/audio/Hanuman%20Chalisa.mp3
3. Add action → Play Sound (or "Open URLs") to play the URL.
4. Give the shortcut a name like "Play Hanuman Chalisa" and add to Siri with a phrase.

Pros: Lowest latency; works offline if file cached by iOS.
Cons: Separate shortcut per file.

Option B — Search & play by name (flexible)

1. Create new shortcut.
2. Add action → Dictate Text (or Ask for Input) to capture the song name (e.g., "Hanuman Chalisa").
3. Add action → URL. Set to your API endpoint with query param, example:
   https://your-host.example.com/api/audio/list?search=
4. Add action → Get Contents of URL. Set Method: GET, Get: As JSON.
5. Add action → Get Dictionary Value → Get the first element from `files` array.
6. Add action → Text. Build the full audio URL: `https://your-host.example.com/audio/` + the filename from step 5.
7. Add action → Play Sound (Open URLs) to play the URL.
8. Name the shortcut and add a Siri phrase like "Play sacred audio".

Notes & Tips

- When running on localhost during development, use ngrok to expose `http://localhost:5000` to a public URL.
- If your server requires auth, create an API token and use `Get Contents of URL` headers to include it. Prefer short-lived tokens for security.
- For richer integration, create a small JSON endpoint `/api/audio/play?name=` that returns a playable redirect or plays via a connected speaker—this allows single-step shortcuts.

Security

- Serving user-uploaded files from `public/audio` is fine for trusted environments. For public deployments, validate uploads and consider virus scanning, size limits, and content-type checks.

Support

If you want, I can:
- Add a `/api/audio/play?name=` endpoint that responds with the first match URL (convenience for Siri Shortcuts).
- Provide a ready-made Shortcuts .shortcut file and instructions for installing.

— Darshan Assistant dev notes
