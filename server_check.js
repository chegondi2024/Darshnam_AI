const fs = require('fs');
(async () => {
  const urls = [
    'http://localhost:5000/api/ai/darshan-advice?sector=tirupati',
    'http://127.0.0.1:5001/api/ai/darshan-advice?sector=tirupati',
    'http://localhost:5001/api/ai/darshan-advice?sector=tirupati',
    'http://localhost:5179/api/ai/darshan-advice?sector=tirupati'
  ];

  const results = [];
  for (const u of urls) {
    const entry = { url: u };
    try {
      const res = await fetch(u, { method: 'GET' });
      entry.status = res.status;
      entry.headers = {};
      res.headers.forEach((v, k) => { entry.headers[k] = v; });
      const text = await res.text();
      entry.body = text.slice(0, 5000);
    } catch (e) {
      entry.error = String(e && (e.message || e));
    }
    results.push(entry);
  }
  fs.writeFileSync('server_check_output.json', JSON.stringify({ ts: Date.now(), results }, null, 2));
  console.log('Wrote server_check_output.json');
})();
