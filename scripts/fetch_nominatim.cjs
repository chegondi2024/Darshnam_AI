const fs = require('fs');
const path = require('path');
let fetch;
try { fetch = global.fetch || require('node-fetch'); } catch (e) { fetch = global.fetch; }

const hubs = [
  { id: 'tirupati', q: 'Tirumala Venkateswara Temple, Tirupati, Andhra Pradesh, India' },
  { id: 'sabarimala', q: 'Sabarimala Ayyappa Temple, Sabarimala, Kerala, India' },
  { id: 'vijayawada', q: 'Kanaka Durga Temple, Vijayawada, Andhra Pradesh, India' },
  { id: 'srisailam', q: 'Mallikarjuna Temple, Srisailam, Andhra Pradesh, India' },
  { id: 'simhachalam', q: 'Simhachalam Temple, Visakhapatnam, Andhra Pradesh, India' },
  { id: 'annavaram', q: 'Annavaram Satyanarayana Swamy Temple, Annavaram, Andhra Pradesh, India' },
  { id: 'madurai_meenakshi', q: 'Meenakshi Amman Temple, Madurai, Tamil Nadu, India' },
  { id: 'varanasi_kashi', q: 'Kashi Vishwanath Temple, Varanasi, Uttar Pradesh, India' },
  { id: 'puri_jagannath', q: 'Jagannath Temple, Puri, Odisha, India' },
  { id: 'kedarnath', q: 'Kedarnath Temple, Kedarnath, Uttarakhand, India' },
  { id: 'badrinath', q: 'Badrinath Temple, Badrinath, Uttarakhand, India' },
  { id: 'somnath', q: 'Somnath Temple, Somnath, Gujarat, India' }
];

const outPath = path.join(__dirname, '..', 'src', 'data', 'hubOverrides.json');

async function fetchOne(q) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'DarshanamAI/1.0 (dev@darshanam.ai)' }
  });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const json = await res.json();
  if (!json || json.length === 0) return null;
  const item = json[0];
  return { lat: Number(item.lat), lon: Number(item.lon), display_name: item.display_name };
}

async function main() {
  const out = {};
  for (const h of hubs) {
    try {
      process.stdout.write(`Resolving ${h.id}... `);
      const r = await fetchOne(h.q);
      if (r) {
        out[h.id] = { center: [r.lat, r.lon], display_name: r.display_name };
        console.log(`ok ${r.lat},${r.lon}`);
      } else {
        out[h.id] = { center: null, display_name: null };
        console.log('not found');
      }
      await new Promise(s => setTimeout(s, 1200));
    } catch (e) {
      console.error('failed', e.message);
      out[h.id] = { center: null, display_name: null, error: e.message };
    }
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', outPath);
}

main().catch(err => { console.error(err); process.exit(1); });
