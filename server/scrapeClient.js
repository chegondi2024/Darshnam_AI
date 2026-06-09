const axios = require('axios');
const url = require('url');

// Simple per-host rate limiter + retry/backoff
const lastCall = {}; // hostname -> timestamp
const MIN_INTERVAL = 1200; // ms between calls to same host

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRateLimit(targetUrl, opts = {}) {
  const parsed = url.parse(targetUrl);
  const host = parsed.host;
  const now = Date.now();
  const last = lastCall[host] || 0;
  const since = now - last;
  if (since < MIN_INTERVAL) {
    await sleep(MIN_INTERVAL - since + 50);
  }

  const maxAttempts = opts.retries || 3;
  let attempt = 0;
  let backoff = opts.backoff || 500;

  while (attempt < maxAttempts) {
    try {
      const res = await axios.get(targetUrl, {
        timeout: opts.timeout || 8000,
        headers: Object.assign({ 
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9'
        }, opts.headers || {})
      });
      lastCall[host] = Date.now();
      return res.data;
    } catch (e) {
      attempt++;
      if (attempt >= maxAttempts) {
        throw e;
      }
      // exponential backoff with jitter
      const jitter = Math.floor(Math.random() * 200);
      await sleep(backoff + jitter);
      backoff *= 2;
    }
  }
}

module.exports = { fetchWithRateLimit };
