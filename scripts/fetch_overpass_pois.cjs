#!/usr/bin/env node
// Fetch POIs from OpenStreetMap Overpass API for each hub center in hubOverrides.json
// No API key required. Writes src/data/overpass_poiOverrides.json

const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');

const repoRoot = path.resolve(__dirname, '..');
const hubOverridesPath = path.join(repoRoot, 'src', 'data', 'hubOverrides.json');
const outPath = path.join(repoRoot, 'src', 'data', 'overpass_poiOverrides.json');

function safeReadJSON(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return {}; } }

// Tags to search and a simple mapping to our canonical POI names
const TAG_QUERIES = [
  { name: 'hospital', expr: '[amenity=hospital]' },
  { name: 'parking', expr: '[amenity=parking]' },
  { name: 'guest house', expr: '[tourism=guest_house]' },
  { name: 'locker', expr: '[amenity=locker][name~"locker|deposit|left luggage",i]' },
  { name: 'bus station', expr: '[highway=bus_stop]' },
  { name: 'railway station', expr: '[railway=station]' },
  { name: 'police station', expr: '[amenity=police]' },
  { name: 'temple', expr: '[amenity=place_of_worship]' }
];

const EXTRA_NAME_FILTERS = [
  { name: 'pac', regex: 'pac|p.a.c|paying and accom', tag: '' }
];

// Utility: sleep
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

const OVERPASS_ENDPOINTS = [
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];

async function postOverpass(endpoint, query) {
  try {
    const res = await fetch(endpoint, { method: 'POST', body: query, headers: { 'Content-Type': 'text/plain', 'User-Agent': 'DarshanamAI/1.0 (+https://example.com)' }, timeout: 120000 });
    if (!res.ok) {
      const txt = await res.text().catch(() => '<no body>');
      return { ok: false, status: res.status, body: txt };
    }
    const j = await res.json();
    return { ok: true, json: j };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

async function fetchForHub(hubKey, center) {
  const [lat, lon] = center;
  const radii = [1500, 3000];
  const collected = [];
  for (const radius of radii) {
    for (const tagItem of TAG_QUERIES) {
      // Build a compact query for this single tag
      const q = `(node(around:${radius},${lat},${lon})${tagItem.expr};way(around:${radius},${lat},${lon})${tagItem.expr};relation(around:${radius},${lat},${lon})${tagItem.expr};)`;
      // PAC/name heuristic
      const nameFilter = `(node(around:${radius},${lat},${lon})[name~"(?i)pac|choultry|chowrangi|chowri|choultry"];way(around:${radius},${lat},${lon})[name~"(?i)pac|choultry|chowrangi|chowri|choultry"];relation(around:${radius},${lat},${lon})[name~"(?i)pac|choultry|chowrangi|chowri|choultry"]; )`;
      const fullQuery = `[out:json][timeout:60];(${q}${nameFilter});out center;`;
      // Try endpoints in sequence with small delays
      for (const endpoint of OVERPASS_ENDPOINTS) {
        console.log(`Querying Overpass ${endpoint} for ${hubKey} tag ${tagItem.name} radius ${radius}`);
        const res = await postOverpass(endpoint, fullQuery);
        if (res.ok && res.json && Array.isArray(res.json.elements) && res.json.elements.length > 0) {
          const items = res.json.elements.map(e => {
            let coords = null;
            if (e.type === 'node') coords = [e.lat, e.lon];
            else if (e.type === 'way' || e.type === 'relation') coords = e.center ? [e.center.lat, e.center.lon] : null;
            return { id: `${hubKey}::osm::${e.type}::${e.id}`, name: (e.tags && (e.tags['name'] || e.tags['ref'])) || (e.tags && Object.values(e.tags)[0]) || `${e.type}:${e.id}`, coords, raw: e };
          }).filter(x => x.coords !== null);
          for (const it of items) collected.push(it);
          // polite pause to avoid hammering
          await sleep(1200);
          break; // don't try other endpoints for this tag+radius if one succeeded
        } else {
          console.warn('No results or error from', endpoint, 'status/body/error:', res.status || res.error || (res.body && res.body.slice ? res.body.slice(0,200) : res.body));
          await sleep(1200);
          continue;
        }
      }
    }
    // after all tags for this radius, longer pause before next radius
    await sleep(2500);
  }
  // final pause between hubs
  await sleep(3000);
  // Deduplicate by id
  const seen = new Map();
  for (const p of collected) if (!seen.has(p.id)) seen.set(p.id, p);
  return Array.from(seen.values());
}

async function main() {
  const hubs = safeReadJSON(hubOverridesPath) || {};
  const out = {};
  for (const hubKey of Object.keys(hubs)) {
    const h = hubs[hubKey];
    if (!h || !Array.isArray(h.center) || h.center.length !== 2) continue;
    console.log('Fetching Overpass POIs for', hubKey);
    const pois = await fetchForHub(hubKey, h.center);
    if (pois.length > 0) out[hubKey] = pois.map(p => ({ ...p, source: 'overpass' }));
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', outPath);
}

main().catch(e => { console.error(e); process.exit(1); });
