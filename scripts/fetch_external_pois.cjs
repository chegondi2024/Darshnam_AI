#!/usr/bin/env node
// Fetch POIs from external APIs (GROQ / SAMBANOVA) and merge with Nominatim results.
// This script is intentionally conservative: it attempts to call configured endpoints
// and falls back to existing `scripts/fetch_hub_pois.cjs` (Nominatim) when available.

const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');
const cp = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const hubOverridesPath = path.join(repoRoot, 'src', 'data', 'hubOverrides.json');
const poiOverridesPath = path.join(repoRoot, 'src', 'data', 'poiOverrides.json');
const outPath = path.join(repoRoot, 'src', 'data', 'groq_sambanova_poiOverrides.json');

function safeReadJSON(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return {}; }
}

async function trySambanova(hubs) {
  const url = process.env.SAMBANOVA_API_URL;
  const key = process.env.SAMBANOVA_API_KEY;
  if (!url || !key) return {};
  console.log('Attempting SAMBANOVA fetch from', url);
  const results = {};
  for (const hub of Object.keys(hubs)) {
    try {
      const endpoint = url.endsWith('/') ? `${url}pois` : `${url}/pois`;
      const body = { hub };
      let res;
      try {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': key },
          body: JSON.stringify(body),
          timeout: 20000
        });
      } catch (e) {
        // try GET fallback with query param
        const q = `${endpoint}?hub=${encodeURIComponent(hub)}`;
        res = await fetch(q, { headers: { 'x-api-key': key }, timeout: 20000 });
      }
      if (res && res.ok) {
        const j = await res.json();
        if (Array.isArray(j) && j.length > 0) results[hub] = j;
        else if (j && Array.isArray(j.results)) results[hub] = j.results;
      }
    } catch (e) { /* ignore per-hub errors */ }
  }
  return results;
}

async function tryGroq(hubs) {
  const url = process.env.GROQ_API_URL;
  const key = process.env.GROQ_API_KEY;
  if (!url || !key) return {};
  console.log('Attempting GROQ fetch from', url);
  const results = {};
  try {
    // If this looks like a Sanity GROQ endpoint, treat it accordingly.
    if (url.includes('api.sanity.io')) {
      // Expect user to set GROQ_API_URL to something like
      // https://<project>.api.sanity.io/v2021-06-07/data/query/<dataset>
      // We'll request all POIs and then group by hub if present.
      const q = encodeURIComponent('*[_type=="poi"]{name,location,hub}');
      const full = `${url}?query=${q}`;
      const res = await fetch(full, { headers: { Authorization: `Bearer ${key}` }, timeout: 20000 });
      if (res.ok) {
        const j = await res.json();
        if (j && Array.isArray(j.result || j)) {
          const arr = j.result || j;
          for (const item of arr) {
            const hub = (item.hub && (item.hub.slug || item.hub)) || 'unknown';
            const hubKey = typeof hub === 'string' ? hub : (hub.current || hub._ref || 'unknown');
            results[hubKey] = results[hubKey] || [];
            results[hubKey].push(item);
          }
        }
      }
    } else {
      // Generic GROQ endpoint: attempt a POST with a simple query payload.
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ query: '*[_type=="poi"]{name,location,hub}' }), timeout: 20000 });
      if (res.ok) {
        const j = await res.json();
        if (Array.isArray(j)) {
          for (const item of j) {
            const hub = (item.hub && (item.hub.slug || item.hub)) || 'unknown';
            const hubKey = typeof hub === 'string' ? hub : (hub.current || hub._ref || 'unknown');
            results[hubKey] = results[hubKey] || [];
            results[hubKey].push(item);
          }
        }
      }
    }
  } catch (e) { /* ignore errors */ }
  return results;
}

async function main() {
  const hubs = safeReadJSON(hubOverridesPath);

  // Ensure Nominatim-based POIs exist by invoking existing script if present.
  try {
    const fh = path.join(repoRoot, 'scripts', 'fetch_hub_pois.cjs');
    if (fs.existsSync(fh)) {
      console.log('Running existing Nominatim fetch script to seed POIs...');
      cp.execSync('node scripts/fetch_hub_pois.cjs', { stdio: 'inherit' });
    }
  } catch (e) { console.warn('Nominatim seed script failed or not present:', e.message); }

  const nominatimPois = safeReadJSON(poiOverridesPath) || {};

  const samb = await trySambanova(hubs || {});
  const groq = await tryGroq(hubs || {});

  // Merge results: priority external (SAMBANOVA -> GROQ) then Nominatim seed -> write output
  const out = {};
  const allHubKeys = new Set([...Object.keys(hubs || {}), ...Object.keys(nominatimPois || {}), ...Object.keys(samb || {}), ...Object.keys(groq || {})]);
  for (const hub of allHubKeys) {
    const merged = [];
    const seen = new Set();
    const pushItems = (arr, source) => {
      if (!Array.isArray(arr)) return;
      for (const it of arr) {
        const id = (it.id || it._id || it.name || JSON.stringify(it)).toString();
        if (seen.has(id)) continue;
        seen.add(id);
        const coords = it.coords || it.location || (it.lat && it.lng ? [it.lat, it.lng] : null) || it.geometry || null;
        merged.push({ id, name: it.name || it.display_name || it.title || id, coords, raw: it, source });
      }
    };
    pushItems(samb[hub], 'sambanova');
    pushItems(groq[hub], 'groq');
    pushItems(nominatimPois[hub], 'nominatim');
    if (merged.length > 0) out[hub] = merged;
  }

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote merged overrides to', outPath);
}

main().catch(err => { console.error(err); process.exit(1); });
