#!/usr/bin/env node
// Usage: node scripts/post-json.js <url> '<json-string>'
const url = process.argv[2] || 'http://localhost:5000/api/ai/stream?force_mock=true';
const bodyArg = process.argv[3] || JSON.stringify({ prompt: 'hello from helper', context: '' });
let payload;
try {
  payload = typeof bodyArg === 'string' ? JSON.parse(bodyArg) : bodyArg;
} catch (e) {
  console.error('Invalid JSON payload:', e.message);
  process.exit(1);
}

(async () => {
  try {
    const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    console.log('STATUS', resp.status);
    if (resp.body && typeof resp.body.getReader === 'function') {
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) process.stdout.write(dec.decode(value));
      }
      console.log('\n--- end ---');
    } else if (resp.body && typeof resp.body.on === 'function') {
      resp.body.on('data', (c) => process.stdout.write(c));
      resp.body.on('end', () => console.log('\n--- end ---'));
    } else {
      const t = await resp.text();
      console.log(t);
    }
  } catch (e) {
    console.error('Request failed:', e && e.message ? e.message : e);
  }
})();
