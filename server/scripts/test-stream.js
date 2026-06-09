// Simple streaming test client for /api/ai/stream
// Usage: node scripts/test-stream.js "Your prompt here"

const url = process.env.SERVER_URL || 'http://localhost:5000/api/ai/stream';
const prompt = process.argv.slice(2).join(' ') || 'Hello from Darshan stream test';

(async () => {
  try {
    console.log(`Posting to ${url} prompt=${prompt.slice(0,80)}`);
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context: '' })
    });

    if (!resp.ok) {
      const t = await resp.text().catch(() => '<no-body>');
      console.error('Stream endpoint returned', resp.status);
      console.error(t);
      // fallback to non-stream endpoint for diagnostics
      const chatUrl = url.replace('/stream', '/chat');
      console.log(`FALLBACK: Posting to ${chatUrl}`);
      const r2 = await fetch(chatUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, context: '' }) });
      const j2 = await r2.text().catch(() => '<no-body>');
      console.log('CHAT fallback status:', r2.status);
      console.log(j2);
      return;
    }

    const stream = resp.body;
    if (!stream) {
      console.error('No streaming body returned');
      return;
    }

    // Node 18+ provides a WHATWG ReadableStream (resp.body.getReader),
    // older patterns expose a Node stream with .on('data'). Support both.
    if (typeof stream.getReader === 'function') {
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      (async () => {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) process.stdout.write(decoder.decode(value));
        }
        console.log('\n--- stream ended ---');
      })().catch(err => console.error('Stream read error:', err));
    } else if (typeof stream.on === 'function') {
      stream.on('data', (chunk) => process.stdout.write(chunk.toString()));
      stream.on('end', () => console.log('\n--- stream ended ---'));
      stream.on('error', (err) => console.error('Stream error:', err));
    } else {
      console.error('Unknown stream type');
    }

  } catch (e) {
    console.error('Request failed:', e.message || e);
  }
})();
