// Script: build_rag_embeddings.js
// Usage: node server/scripts/build_rag_embeddings.js
// Requires OPENAI_API_KEY in environment to create embeddings (optional). If missing, script will dump plain text corpus.

const fs = require('fs');
const path = require('path');
const axios = require('axios');

async function main() {
  const dataPath = path.join(__dirname, '..', 'data', 'templeKnowledge.json');
  const outPath = path.join(__dirname, '..', 'data', 'darshan_embeddings.json');
  const raw = fs.readFileSync(dataPath, 'utf8');
  const json = JSON.parse(raw);
  const entries = Array.isArray(json) ? json : (json.templeKnowledge || []);

  const corpus = entries.map(e => {
    const txt = [];
    txt.push(e.name || '');
    if (e.darshan_details) {
      if (e.darshan_details.timings) txt.push(`Timings: ${e.darshan_details.timings}`);
      if (e.darshan_details.darshan_types) txt.push('Darshan Types: ' + (e.darshan_details.darshan_types.map(dt => `${dt.type}: ${dt.wait || ''}`).join('; ')));
      if (e.daily_schedule) txt.push('Daily schedule: ' + (e.daily_schedule.map(s=>`${s.time} ${s.event}`).join('; ')));
    }
    return { id: e.id || (e.name || '').toLowerCase().replace(/\s+/g,'_'), name: e.name, text: txt.join('\n') };
  });

  const OPENAI_KEY = process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY;
  if (!OPENAI_KEY) {
    console.log('OPENAI_API_KEY not found. Writing plain corpus to', outPath);
    fs.writeFileSync(outPath, JSON.stringify({ generated_at: new Date().toISOString(), provider: 'none', corpus }, null, 2));
    return;
  }

  const embeddings = [];
  for (const item of corpus) {
    try {
      const resp = await axios.post('https://api.openai.com/v1/embeddings', { model: 'text-embedding-3-small', input: item.text }, { headers: { Authorization: `Bearer ${OPENAI_KEY}` } });
      const emb = resp.data.data && resp.data.data[0] && resp.data.data[0].embedding;
      embeddings.push({ id: item.id, name: item.name, text: item.text, embedding: emb });
      console.log('Embedded', item.name);
    } catch (e) {
      console.warn('Embedding failed for', item.name, e.message || e);
    }
  }
  fs.writeFileSync(outPath, JSON.stringify({ generated_at: new Date().toISOString(), provider: 'openai', embeddings }, null, 2));
  console.log('Wrote embeddings to', outPath);
}

main().catch(e=>{ console.error(e); process.exit(1); });
