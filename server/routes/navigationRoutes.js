/**
 * DARSHANAM AI — Navigation Route Service
 * Backend proxy for OSRM routing with temple-specific enhancements.
 * POST /api/route  → returns route with steps, distance, duration, sacred waypoints
 */
const express = require('express');
const router  = express.Router();
const fetch   = (...args) => import('node-fetch').then(({ default: f }) => f(...args));

// ── Route cache (5-min TTL) ──
const routeCache = new Map();
const CACHE_TTL  = 5 * 60 * 1000;

// ── Geocode cache (10-min TTL per coordinate cell) ──
const geocodeCache  = new Map();
const GEOCODE_TTL   = 10 * 60 * 1000;
const roundCoord    = (v) => Math.round(v * 100) / 100; // ~1.1 km grid — good hit rate

// Temple-specific sacred waypoints injected into routes
const TEMPLE_SACRED_WAYPOINTS = {
   tirupati: [
      { name: 'Alipiri Gate',       coords: [13.6500, 79.4000], note: 'Main entry checkpoint — tokens issued here' },
      { name: 'VQC Complex',        coords: [13.6850, 79.3480], note: 'Queue complex — bring SSD ticket' },
   ],
   sabarimala: [
      { name: 'Nilackal Parking',   coords: [9.3550, 77.0240],  note: 'Park here — shuttles to Pamba run every 20 min' },
      { name: 'Pamba Base Camp',    coords: [9.3804, 77.0022],  note: 'Start of 5 km forest trek to Sannidhanam' },
   ],
   varanasi_kashi: [
      { name: 'Dashashwamedh Ghat', coords: [25.3080, 83.0110], note: 'Main ghat — Ganga Aarti every evening at 7 PM' },
   ],
   kedarnath: [
      { name: 'Gaurikund',          coords: [30.6567, 79.0167], note: 'Trek starts here — 16 km to Kedarnath' },
      { name: 'Kedarnath Helipad',  coords: [30.7300, 79.0620], note: 'Helicopter landing point (alternate route)' },
   ],
};

/**
 * GET /api/route/waypoints/:sector
 * Returns the sacred waypoints for a given temple sector.
 */
router.get('/route/waypoints/:sector', (req, res) => {
   const { sector } = req.params;
   const waypoints = TEMPLE_SACRED_WAYPOINTS[sector] || [];
   res.json({ sector, waypoints });
});

/**
 * GET /api/geocode/reverse?lat=&lng=
 * Reverse geocodes a coordinate to a place name, with 10-min server-side cache.
 */
router.get('/geocode/reverse', async (req, res) => {
   const lat = parseFloat(req.query.lat);
   const lng = parseFloat(req.query.lng);
   if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ error: 'Invalid coordinates' });

   const key = `${roundCoord(lat)},${roundCoord(lng)}`;
   const cached = geocodeCache.get(key);
   if (cached && (Date.now() - cached.ts) < GEOCODE_TTL) {
      return res.json({ name: cached.name, cached: true });
   }

   try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`;
      const nmRes = await fetch(url, {
         headers: { 'User-Agent': 'DarshanamAI/1.0', 'Accept-Language': 'en' },
         timeout: 6000,
      });
      if (!nmRes.ok) throw new Error('Nominatim non-ok');
      const data = await nmRes.json();
      const addr = data.address || {};
      const name =
         addr.amenity || addr.tourism || addr.historic || addr.leisure ||
         addr.place || data.name || addr.road || addr.pedestrian ||
         addr.village || addr.suburb || addr.neighbourhood || addr.town || addr.city ||
         (data.display_name ? data.display_name.split(',').map(p => p.trim()).filter(p => p && !/^\d+$/.test(p)).slice(0, 2).join(', ') : 'Selected Location');

      geocodeCache.set(key, { name, ts: Date.now() });
      console.log(`[GEOCODE] ${lat},${lng} → "${name}"`);
      res.json({ name });
   } catch (err) {
      console.warn('[GEOCODE] Backend geocode failed:', err.message);
      res.status(503).json({ error: 'Geocode unavailable' });
   }
});

/**
 * POST /api/route
 * Body: { from: [lat, lng], to: [lat, lng], mode: 'driving'|'walking'|'trek', sector?: string }
 * Returns: { coordinates, distance, duration, steps, summary, sacredWaypoints }
 */
router.post('/route', async (req, res) => {
   const { from, to, mode = 'driving', sector } = req.body;

   if (!from || !to || !Array.isArray(from) || !Array.isArray(to)) {
      return res.status(400).json({ error: 'Missing or invalid from/to coordinates' });
   }

   const profile = mode === 'trek' || mode === 'walking' ? 'walking' : 'driving';
   const cacheKey = `${from.join(',')}->${to.join(',')}:${profile}`;

   // Check cache
   const cached = routeCache.get(cacheKey);
   if (cached && (Date.now() - cached.ts) < CACHE_TTL) {
      console.log(`[NAV] Cache hit for ${cacheKey}`);
      return res.json({ ...cached.data, cached: true });
   }

   const coordsStr = `${from[1]},${from[0]};${to[1]},${to[0]}`;
   const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordsStr}?overview=full&geometries=geojson&steps=true`;

   try {
      const osrmRes = await fetch(osrmUrl, { timeout: 10000 });
      const osrmData = await osrmRes.json();

      if (osrmData.code !== 'Ok') throw new Error('OSRM returned non-Ok code');

      const route    = osrmData.routes[0];
      const coords   = route.geometry.coordinates.map(c => [c[1], c[0]]);
      const distance = (route.distance / 1000).toFixed(1);
      const duration = Math.round(route.duration / 60);
      const formattedDuration = duration > 60
         ? `${Math.floor(duration / 60)} hr ${duration % 60} min`
         : `${duration} min`;

      const steps = route.legs.flatMap(leg => leg.steps).map(s => ({
         name:     s.name,
         distance: s.distance,
         duration: s.duration,
         maneuver: s.maneuver,
      }));

      const result = {
         coordinates:    coords,
         distance,
         duration:       formattedDuration,
         durationMins:   duration,
         steps,
         summary:        route.legs.map(l => l.summary).join(' → '),
         mode,
         sector,
         sacredWaypoints: TEMPLE_SACRED_WAYPOINTS[sector] || [],
         source:         'OSRM_BACKEND_PROXY',
         timestamp:      new Date().toISOString(),
      };

      routeCache.set(cacheKey, { data: result, ts: Date.now() });
      console.log(`[NAV] Route computed: ${from} → ${to} | ${distance}km | ${formattedDuration}`);
      res.json(result);

   } catch (err) {
      console.error('[NAV] OSRM failed:', err.message);
      // Graceful fallback: return a straight-line path so UI still works
      res.json({
         coordinates:     [from, to],
         distance:        'Direct',
         duration:        'N/A',
         steps:           [],
         summary:         'Straight-line path (routing service offline)',
         mode,
         sector,
         sacredWaypoints: TEMPLE_SACRED_WAYPOINTS[sector] || [],
         source:          'FALLBACK_DIRECT',
         timestamp:       new Date().toISOString(),
      });
   }
});

module.exports = router;
