Streaming dev notes — safe request examples

When testing `/api/ai/stream` from different shells, quoting rules differ. Use these safe options.

1) Using the included Node helper (recommended)

```bash
# from repo root
node server/scripts/post-json.js "http://localhost:5000/api/ai/stream?force_mock=true" '{"prompt":"hello from helper","context":""}'
```

2) Using Node one-liner (cross-shell safe)

```bash
node -e "(async()=>{const r=await fetch('http://localhost:5000/api/ai/stream?force_mock=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:'hello','context':''})});console.log('status',r.status);const t=await r.text();console.log(t)})()"
```

3) curl on Linux / macOS (bash)

```bash
curl -v -N -X POST 'http://localhost:5000/api/ai/stream?force_mock=true' \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"hello from curl","context":""}'
```

4) curl on Windows PowerShell — prefer single-quoted JSON inside double quotes or use the Node helper

```powershell
# PowerShell: wrap payload in single quotes inside double quotes
curl.exe -v -N -X POST "http://localhost:5000/api/ai/stream?force_mock=true" -H "Content-Type: application/json" -d '{"prompt":"hello from powershell","context":""}'

# If PowerShell mangles quoting, use the Node helper above
```

Notes
- Use `?force_mock=true` to force the local SSE mock even when an OpenAI key is configured.
- If you see `Malformed JSON in request body`, your client sent invalid JSON (check quoting). Use the Node helper to avoid shell quoting problems.
