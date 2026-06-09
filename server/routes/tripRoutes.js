const express = require('express');
const fetch = global.fetch || require('node-fetch');
const router = express.Router();
const { estimateFuelAndCost } = require('../utils/fuelEstimator');

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const ORS_KEY = process.env.OPENROUTESERVICE_API_KEY;

// Simple geocode via Nominatim (no API key required)
async function geocodePlace(place) {
  const q = encodeURIComponent(place);
  const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'DarshanAI/1.0 (+https://example.com)' } });
  if (!res.ok) return null;
  const json = await res.json();
  if (!json || !json[0]) return null;
  return { lat: parseFloat(json[0].lat), lon: parseFloat(json[0].lon), display_name: json[0].display_name };
}

// OSRM direct directions (used as fallback when ORS not available)
async function osrmDirections(start, end, profile = 'driving') {
  try {
    console.debug('[tripRoutes] osrmDirections called', { start, end, profile });
    const coordStr = `${start.lon},${start.lat};${end.lon},${end.lat}`;
    const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson&steps=true`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('OSRM_REQUEST_FAILED');
    const data = await r.json();
    if (data.code !== 'Ok') throw new Error('OSRM_NON_OK');
    const route = data.routes && data.routes[0];
    const coords = (route.geometry && route.geometry.coordinates) || [];
    const raw = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: { summary: { distance: route.distance, duration: route.duration }, segments: route.legs && route.legs[0] ? { steps: route.legs.flatMap(l => l.steps) } : {} } }
      ]
    };
    const steps = route.legs ? route.legs.flatMap(leg => leg.steps) : [];
    return { raw, distance: route.distance || 0, duration: route.duration || 0, steps };
  } catch (e) {
    console.warn('osrmDirections failed', e.message);
    const raw = { type: 'FeatureCollection', features: [ { type: 'Feature', geometry: { type: 'LineString', coordinates: [[start.lon,start.lat],[end.lon,end.lat]] }, properties: {} } ] };
    return { raw, distance: 0, duration: 0, steps: [] };
  }
}

async function orsDirections(start, end, profile = 'driving-car') {
  // If ORS key is not configured, fall back to OSRM
  console.debug('[tripRoutes] ORS_KEY value:', !!ORS_KEY);
  if (!ORS_KEY) {
    console.debug('[tripRoutes] ORS key missing, using OSRM fallback');
    return osrmDirections(start, end, profile);
  }
  try {
    console.debug('[tripRoutes] Calling ORS API');
    const body = { coordinates: [[start.lon, start.lat], [end.lon, end.lat]], instructions: true, geometry: true };
    const res = await fetch(`https://api.openrouteservice.org/v2/directions/${profile}/geojson`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: ORS_KEY, Accept: 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`ORS_FAILED: ${res.status} ${txt}`);
    }
    const json = await res.json();
    const summary = (json && json.features && json.features[0] && json.features[0].properties && json.features[0].properties.summary) || {};
    const steps = (json && json.features && json.features[0] && json.features[0].properties && json.features[0].properties.segments && json.features[0].properties.segments[0] && json.features[0].properties.segments[0].steps) || [];
    return { raw: json, distance: summary.distance || 0, duration: summary.duration || 0, steps };
  } catch (e) {
    console.warn('ORS request failed, falling back to OSRM', e.message);
    return osrmDirections(start, end, profile);
  }
}

async function openaiParse(query) {
  const prompt = `Parse the following travel planning request into JSON with keys: origin, destination, days, budget, vehicle. If any value is missing, return null for that field. Respond only with valid JSON. Request:\n\n${query}`;
  // Try OpenAI first
  if (OPENAI_KEY) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
        body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'user', content: prompt }], max_tokens: 300 })
      });
      if (res.ok) {
        const js = await res.json();
        const reply = js.choices && js.choices[0] && js.choices[0].message && js.choices[0].message.content;
        try { return JSON.parse(reply); } catch (e) { return null; }
      }
    } catch (e) { console.warn('OpenAI parse failed', e.message); }
  }

  // Fallback: Groq if available
  const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || null;
  if (GROQ_KEY) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'user', content: prompt }], max_tokens: 300 })
      });
      if (res.ok) {
        const js = await res.json();
        const reply = js.choices && js.choices[0] && js.choices[0].message && js.choices[0].message.content;
        try { return JSON.parse(reply); } catch (e) { return null; }
      }
    } catch (e) { console.warn('Groq parse failed', e.message); }
  }

  return null;
}

async function openaiAssemble(plan) {
  const prompt = `You are a travel assistant. Given the structured trip plan JSON, produce a friendly day-by-day itinerary summary and short safety notes. Return JSON: {summary: string, days: [{day: int, notes: string, routeUrl: string}]}. Input:\n${JSON.stringify(plan, null, 2)}`;
  if (OPENAI_KEY) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
        body: JSON.stringify({ model: 'gpt-3.5-turbo', messages: [{ role: 'user', content: prompt }], max_tokens: 500 })
      });
      if (res.ok) {
        const js = await res.json();
        const reply = js.choices && js.choices[0] && js.choices[0].message && js.choices[0].message.content;
        try { return JSON.parse(reply); } catch (e) { return { summary: reply }; }
      }
    } catch (e) { console.warn('OpenAI assemble failed', e.message); }
  }

  const GROQ_KEY = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || null;
  if (GROQ_KEY) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'user', content: prompt }], max_tokens: 1000 })
      });
      if (res.ok) {
        const js = await res.json();
        const reply = js.choices && js.choices[0] && js.choices[0].message && js.choices[0].message.content;
        try { return JSON.parse(reply); } catch (e) { return { summary: reply }; }
      }
    } catch (e) { console.warn('Groq assemble failed', e.message); }
  }

  return null;
}

// POI lookup using Overpass (OpenStreetMap)
async function getPOIs(lat, lon, radius = 5000, limit = 6) {
  try {
    const q = `[out:json][timeout:25];(\n  node(around:${radius},${lat},${lon})[tourism~"hotel|guest_house|camp_site"];\n  node(around:${radius},${lat},${lon})[amenity~"restaurant|cafe"];\n  node(around:${radius},${lat},${lon})[tourism=viewpoint];\n  way(around:${radius},${lat},${lon})[tourism~"hotel|guest_house|camp_site"];\n  way(around:${radius},${lat},${lon})[amenity~"restaurant|cafe"];\n  way(around:${radius},${lat},${lon})[tourism=viewpoint];\n);out center ${limit};`;
    const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: q });
    if (!res.ok) return [];
    const js = await res.json();
    const elems = js.elements || [];
    const pois = elems.map(el => {
      const tags = el.tags || {};
      const name = tags.name || tags['name:en'] || null;
      const latx = el.lat || (el.center && el.center.lat) || null;
      const lonx = el.lon || (el.center && el.center.lon) || null;
      let type = 'other';
      if (tags.tourism) {
        if (/(hotel|guest_house|camp_site)/i.test(tags.tourism)) type = 'lodging';
        if (/(viewpoint)/i.test(tags.tourism)) type = 'viewpoint';
      }
      if (tags.amenity) {
        if (/(restaurant|cafe)/i.test(tags.amenity)) type = 'food';
      }
      return { id: el.id, name, lat: latx, lon: lonx, type, tags };
    }).filter(p => p.name && p.lat && p.lon);

    // dedupe by name and return top `limit`
    const seen = new Set();
    const out = [];
    for (const p of pois) {
      const key = `${p.name}-${p.type}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(p);
      if (out.length >= limit) break;
    }
    return out;
  } catch (e) {
    console.warn('getPOIs failed', e.message);
    return [];
  }
}

// POST /api/trip/plan
router.post('/plan', async (req, res) => {
  try {
    const { query, origin, destination, days, budget, vehicle } = req.body || {};
    let params = { origin, destination, days, budget, vehicle };

    if (query && (!origin || !destination)) {
      // parse with OpenAI
      try {
        const parsed = await openaiParse(query);
        if (parsed) params = { origin: parsed.origin || origin, destination: parsed.destination || destination, days: parsed.days || days, budget: parsed.budget || budget, vehicle: parsed.vehicle || vehicle };
      } catch (e) {
        console.warn('OpenAI parse failed', e.message);
      }
    }

    if (!params.origin || !params.destination) return res.status(400).json({ ok: false, error: 'missing_origin_destination', message: 'Provide origin and destination or a descriptive query.' });

    // geocode
    const start = await geocodePlace(params.origin);
    const end = await geocodePlace(params.destination);
    if (!start || !end) return res.status(400).json({ ok: false, error: 'geocode_failed', message: 'Could not geocode origin or destination' });

    // route via ORS
    let route;
    try { route = await orsDirections(start, end, params.vehicle && params.vehicle.toLowerCase().includes('bike') ? 'cycling-regular' : 'driving-car'); } catch (e) { console.error('ORS failed', e.message); return res.status(500).json({ ok: false, error: 'ors_failed', message: e.message }); }

    const fuel = estimateFuelAndCost(route.distance || 0, (params.vehicle || 'bike').toLowerCase(), Number(process.env.FUEL_PRICE_PER_LITRE || 100));

    const plan = {
      origin: { ...start, query: params.origin },
      destination: { ...end, query: params.destination },
      distance_m: route.distance || 0,
      duration_s: route.duration || 0,
      fuel,
      days: params.days || 1,
      budget: params.budget || null,
      vehicle: params.vehicle || 'bike'
    };

    // Attach raw route geojson for client-side visualization (best-effort)
    try {
      plan.route = route.raw || null;
      // attach navigation steps (if ORS provided them)
      if (route.steps && Array.isArray(route.steps)) {
        // attempt to get overall coordinates array if available (ORS/OSRM geojson)
        const coords = route.raw && route.raw.features && route.raw.features[0] && route.raw.features[0].geometry && route.raw.features[0].geometry.coordinates ? route.raw.features[0].geometry.coordinates : null;
        plan.nav_steps = route.steps.map((s, idx) => {
          let latlon = null;

          // OSRM style: maneuver.location exists as [lon, lat]
          if (s.maneuver && Array.isArray(s.maneuver.location) && s.maneuver.location.length >= 2) {
            latlon = { lat: s.maneuver.location[1], lon: s.maneuver.location[0] };
          }

          // ORS style: steps often include way_points indexes into the route geometry
          if (!latlon && Array.isArray(s.way_points) && s.way_points.length && coords && Array.isArray(coords)) {
            const wpIndex = s.way_points[0];
            if (typeof wpIndex === 'number' && coords[wpIndex]) latlon = { lat: coords[wpIndex][1], lon: coords[wpIndex][0] };
          }

          // Another ORS variant: step may have a 'location' field as [lon,lat]
          if (!latlon && Array.isArray(s.location) && s.location.length >= 2) {
            latlon = { lat: s.location[1], lon: s.location[0] };
          }

          // Fallback: pick a proportional sample from overall coordinates
          if (!latlon && coords && Array.isArray(coords) && coords.length) {
            const pickIndex = Math.min(coords.length - 1, Math.max(0, Math.floor((idx / Math.max(1, route.steps.length - 1)) * coords.length)));
            const sample = coords[pickIndex];
            if (Array.isArray(sample) && sample.length >= 2) latlon = { lat: sample[1], lon: sample[0] };
          }

          // final fallback: use start or end points
          if (!latlon && route.raw && route.raw.features && route.raw.features[0] && route.raw.features[0].properties && route.raw.features[0].properties.summary) {
            // leave null if we can't reasonably pick a coordinate
            latlon = null;
          }

          // normalize instruction key differences
          const instruction = s.instruction || (s.maneuver && s.maneuver.instruction) || s.description || s.name || '';
          const distance = s.distance || s.length || 0;
          const duration = s.duration || s.time || 0;
          return { instruction, distance, duration, latlon };
        });
      } else {
        plan.nav_steps = [];
      }
    } catch (e) { plan.route = null; }

    // compute a midpoint along the returned route (if available) and fetch POIs
    let midpoint = null;
    try {
      const coords = route.raw && route.raw.features && route.raw.features[0] && route.raw.features[0].geometry && route.raw.features[0].geometry.coordinates;
      if (Array.isArray(coords) && coords.length > 0) {
        const mid = coords[Math.floor(coords.length / 2)];
        if (Array.isArray(mid) && mid.length >= 2) midpoint = { lon: mid[0], lat: mid[1] };
      }
    } catch (e) { /* ignore */ }

    try {
      const [poisStart, poisMid, poisEnd] = await Promise.all([
        getPOIs(start.lat, start.lon),
        midpoint ? getPOIs(midpoint.lat, midpoint.lon) : Promise.resolve([]),
        getPOIs(end.lat, end.lon)
      ]);
      plan.pois = { start: poisStart, mid: poisMid, end: poisEnd };
    } catch (e) {
      plan.pois = { start: [], mid: [], end: [] };
    }

    // assemble friendly itinerary using OpenAI (best-effort)
    let assembled = null;
    try { assembled = await openaiAssemble(plan); } catch (e) { console.warn('OpenAI assemble failed', e.message); }

    res.json({ ok: true, plan, assembled });
  } catch (err) {
    console.error('trip.plan error', err);
    res.status(500).json({ ok: false, error: 'internal', message: err.message });
  }
});

module.exports = router;
