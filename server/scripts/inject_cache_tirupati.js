const fs = require('fs');
const path = require('path');
const db = require('../db');
(async ()=>{
  try {
    const tkRaw = fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8');
    const tkJson = JSON.parse(tkRaw);
    const entries = Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || []);
    const tir = entries.find(e => String(e.id||'').toLowerCase().includes('tirupati')) || entries.find(e => (e.name||'').toLowerCase().includes('tirupati'));
    if (!tir) throw new Error('Tirupati entry not found in templeKnowledge.json');

    const out = [{
      id: tir.id || null,
      name: tir.name || null,
      coordinates: tir.coordinates || null,
      timings: (tir.darshan_details && tir.darshan_details.timings) || null,
      darshan_types: (tir.darshan_details && tir.darshan_details.darshan_types) || null,
      mission_strategy: tir.mission_strategy || null,
      daily_schedule: tir.daily_schedule || null
    }];

    const normalized = 'tirupati';
    await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source) VALUES ($1,$2,$3,$4) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, last_hit=now(), hit_count = query_cache.hit_count + 1', ['Tirupati', normalized, JSON.stringify(out), 'injected-tirupati']);
    console.log('Injected Tirupati-first cache entry');
    process.exit(0);
  } catch (e) {
    console.error('Injection failed:', e && e.message);
    process.exit(1);
  }
})();
