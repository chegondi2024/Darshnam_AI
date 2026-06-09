const path = require('path');
const fs = require('fs');
const db = require('../db');

async function main() {
  const dataPath = path.join(__dirname, '..', 'data', 'templeKnowledge.json');
  const raw = fs.readFileSync(dataPath, 'utf8');
  const json = JSON.parse(raw);
  const entries = Array.isArray(json) ? json : (json.templeKnowledge || []);

  console.log('Seeding', entries.length, 'temples into query_cache');
  let inserted = 0;
  for (const e of entries) {
    const name = (e.name || '').trim();
    if (!name) continue;
    const obj = {
      id: e.id || null,
      name: e.name || null,
      coordinates: e.coordinates || null,
      timings: e.darshan_details && e.darshan_details.timings || null,
      darshan_types: e.darshan_details && e.darshan_details.darshan_types || null,
      mission_strategy: e.mission_strategy || null,
      daily_schedule: e.daily_schedule || null
    };

    const variants = [name, `${name} darshan timings`, `${name} timings`];
    for (const v of variants) {
      const norm = String(v).toLowerCase().replace(/\s+/g,' ').trim();
      try {
        await db.query('INSERT INTO query_cache (query_text, normalized_text, response, source, hit_count, last_hit) VALUES ($1,$2,$3,$4,1,now()) ON CONFLICT (normalized_text) DO UPDATE SET response=EXCLUDED.response, source=EXCLUDED.source, last_hit=now()', [v, norm, JSON.stringify([obj]), 'seed-script']);
        inserted++;
      } catch (err) {
        console.error('Insert failed for', v, err.message);
      }
    }
  }
  console.log('Inserted/updated', inserted, 'cache entries');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
