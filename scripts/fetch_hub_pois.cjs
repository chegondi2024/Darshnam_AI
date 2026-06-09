const fs = require('fs');
const path = require('path');
let fetch;
try { fetch = global.fetch || require('node-fetch'); } catch (e) { fetch = global.fetch; }

const hubPath = path.join(__dirname, '..', 'src', 'data', 'hubOverrides.json');
const outPath = path.join(__dirname, '..', 'src', 'data', 'poiOverrides.json');

// Default POIs to look up for each hub
const defaultPois = ['hospital', 'parking', 'guest house', 'locker', 'bus station', 'railway station', 'police station'];

// Additional Tirupati-specific PAC names (PAC1..PAC5)
const tirupatiExtras = ['PAC1', 'PAC2', 'PAC3', 'PAC4', 'PAC5', 'Ashwini Hospital'];

async function fetchOne(q) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'DarshanamAI/1.0 (dev@darshanam.ai)' } });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const json = await res.json();
  if (!json || json.length === 0) return null;
  const item = json[0];
  return { lat: Number(item.lat), lon: Number(item.lon), display_name: item.display_name, type: item.type };
}

async function main() {
  const hubs = JSON.parse(fs.readFileSync(hubPath, 'utf8'));
  const out = {};
  for (const hubId of Object.keys(hubs)) {
    const hub = hubs[hubId];
    const baseq = hub && hub.display_name ? hub.display_name.split(',')[0] : hubId;
    out[hubId] = [];
    const pois = [...defaultPois];
    if (hubId === 'tirupati') pois.push(...tirupatiExtras);

    for (const poi of pois) {
      try {
        process.stdout.write(`Resolving ${hubId} -> ${poi} ... `);
        const q = `${poi} near ${baseq}`;
        const r = await fetchOne(q);
        if (r) {
          out[hubId].push({ id: `${hubId}::${poi}`, name: poi, coords: [r.lat, r.lon], display_name: r.display_name, type: r.type });
          console.log(`ok ${r.lat},${r.lon}`);
        } else {
          console.log('not found');
        }
      } catch (e) { console.log('err', e.message); }
      await new Promise(s => setTimeout(s, 1200));
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', outPath);
}

main().catch(err => { console.error(err); process.exit(1); });
