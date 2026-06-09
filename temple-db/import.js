// import.js – fetch temple data and insert into PostgreSQL
require('dotenv').config();
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

// Example list of Wikipedia pages (one per state). In a full run you would generate this list dynamically.
const STATE_PAGES = [
  'https://en.wikipedia.org/wiki/List_of_Hindu_temples_in_Andhra_Pradesh',
  // add more state URLs as needed
];

async function fetchPage(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Failed to fetch ${url}`);
  return await resp.text();
}

async function parseTemples(html) {
  const $ = cheerio.load(html);
  const temples = [];
  // This selector is simplistic – adjust based on actual page structure.
  $('table.wikitable tbody tr').each((i, row) => {
    const cols = $(row).find('td');
    if (cols.length < 2) return;
    const name = $(cols[0]).text().trim();
    const location = $(cols[1]).text().trim(); // may contain city, state
    const summary = $(cols[2] ? cols[2] : cols[1]).text().trim();
    if (name) {
      temples.push({ name, location, summary });
    }
  });
  return temples;
}

async function geocode(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;
  const resp = await fetch(url, { headers: { 'User-Agent': 'TempleDB/1.0' } });
  if (!resp.ok) return {};
  const data = await resp.json();
  if (data.length === 0) return {};
  const { lat, lon, display_name } = data[0];
  return { latitude: parseFloat(lat), longitude: parseFloat(lon), display_name };
}

async function insertTemple(temple) {
  const { name, city, state, latitude, longitude, summary } = temple;
  const mantra = {
    telugu: `Om Namo Venkatesaya. ${summary}`,
    hindi: `Om Namo Venkatesaya. ${summary}`,
    english: `Om Namo Venkatesaya. ${summary}`
  };
  await pool.query(
    `INSERT INTO temples (name, city, state, latitude, longitude, history_summary, source_url) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (name) DO NOTHING`,
    [name, city, state, latitude, longitude, mantra, temple.source]
  );
}

async function main() {
  for (const pageUrl of STATE_PAGES) {
    console.log('Fetching', pageUrl);
    const html = await fetchPage(pageUrl);
    const rawTemples = await parseTemples(html);
    for (const raw of rawTemples) {
      const [city, state] = raw.location.split(',').map(s => s.trim());
      const geo = await geocode(`${raw.name} ${city || ''} ${state || ''}`);
      const temple = {
        name: raw.name,
        city: city || null,
        state: state || null,
        latitude: geo.latitude || null,
        longitude: geo.longitude || null,
        summary: raw.summary,
        source: pageUrl,
      };
      await insertTemple(temple);
    }
  }
  console.log('Import completed');
  await pool.end();
}

main().catch(err => {
  console.error('Import failed', err);
  process.exit(1);
});
