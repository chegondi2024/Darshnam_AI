const fs = require('fs');
const path = require('path');
let fetch;
try { fetch = global.fetch || require('node-fetch'); } catch (e) { fetch = global.fetch; }

const outPath = path.join(__dirname, '..', 'src', 'data', 'hubOverrides.json');
const queries = {
  tirupati: [
    'Sri Venkateswara Temple, Tirumala, Tirupati, Andhra Pradesh, India',
    'Tirumala Venkateswara Temple, Tirumala, Andhra Pradesh, India',
    'Venkateswara Temple, Tirupati, Andhra Pradesh, India'
  ],
  annavaram: [
    'Annavaram Satyanarayana Swamy Temple, Ratnagiri, Annavaram, Andhra Pradesh, India',
    'Annavaram Satyanarayana Swamy Temple, Annavaram, India',
    'Annavaram Temple, Annavaram, Andhra Pradesh, India'
  ]
};

async function fetchOne(q) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'DarshanamAI/1.0 (dev@darshanam.ai)' } });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const json = await res.json();
  if (!json || json.length === 0) return null;
  const item = json[0];
  return { lat: Number(item.lat), lon: Number(item.lon), display_name: item.display_name };
}

async function main() {
  const cur = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  for (const key of Object.keys(queries)) {
    for (const q of queries[key]) {
      try {
        process.stdout.write(`Trying ${key} -> ${q} ... `);
        const r = await fetchOne(q);
        if (r) {
          cur[key] = { center: [r.lat, r.lon], display_name: r.display_name };
          console.log(`ok ${r.lat},${r.lon}`);
          break;
        } else {
          console.log('no');
        }
      } catch (e) { console.log('err', e.message); }
      await new Promise(s => setTimeout(s, 1200));
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(cur, null, 2), 'utf8');
  console.log('Updated', outPath);
}

main().catch(err => { console.error(err); process.exit(1); });
