/**
 * SACRED ROUTE ENGINE (V2 — Backend-Connected)
 * Calls the Darshanam AI backend for route calculation.
 * Falls back to direct OSRM if backend is unavailable.
 */

const BASE_URL = import.meta.env.VITE_API_URL
   ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
   : '';

/**
 * Fetch road-following route from the Darshanam backend (/api/route).
 * Falls back to direct OSRM if backend fails.
 * @param {Array} points   - Array of [lat, lng] pairs (min 2)
 * @param {string} mode    - 'driving' | 'walking' | 'bicycling' | 'trek'
 * @param {string} sector  - Temple sector ID (for sacred waypoints)
 */
export const fetchRoadRoute = async (points, mode = 'driving', sector = '') => {
   if (!points || points.length < 2) return null;

   const from = points[0];
   const to   = points[points.length - 1];

   // ── 1. Try backend proxy ──
   try {
      const res = await fetch(`${BASE_URL}/api/route`, {
         method:  'POST',
         headers: { 'Content-Type': 'application/json' },
         body:    JSON.stringify({ from, to, mode, sector }),
         signal:  AbortSignal.timeout(12000),
      });

      if (res.ok) {
         const data = await res.json();
         console.log(`[ROUTE] Backend proxy OK: ${data.distance}km, ${data.duration}`);
         return data; // already has coordinates, steps, sacredWaypoints, etc.
      }
   } catch (err) {
      console.warn('[ROUTE] Backend proxy failed, falling back to direct OSRM:', err.message);
   }

   // ── 2. Fallback: Direct OSRM ──
   return fetchOsrmDirect(from, to, mode);
};

/** Direct OSRM call (used as fallback only) */
const fetchOsrmDirect = async (from, to, mode) => {
   const profile = (mode === 'trek' || mode === 'walking')
      ? 'walking'
      : (mode === 'bicycling' || mode === 'cycling' || mode === 'bike')
         ? 'cycling'
         : 'driving';
   const coordStr = `${from[1]},${from[0]};${to[1]},${to[0]}`;
   const url = `https://router.project-osrm.org/route/v1/${profile}/${coordStr}?overview=full&geometries=geojson&steps=true`;

   try {
      const res  = await fetch(url, { signal: AbortSignal.timeout(10000) });
      const data = await res.json();

      if (data.code !== 'Ok') throw new Error('OSRM non-Ok');

      const route    = data.routes[0];
      const coords   = route.geometry.coordinates.map(c => [c[1], c[0]]);
      const distance = (route.distance / 1000).toFixed(1);
      const duration = Math.round(route.duration / 60);
      const formattedDuration = duration > 60
         ? `${Math.floor(duration / 60)} hr ${duration % 60} min`
         : `${duration} min`;

      return {
         coordinates:    coords,
         distance,
         duration:       formattedDuration,
         durationMins:   duration,
         steps:          route.legs.flatMap(leg => leg.steps),
         summary:        route.legs.map(l => l.summary).join(' → '),
         sacredWaypoints: [],
         source:         'OSRM_DIRECT_FALLBACK',
      };
   } catch (err) {
      console.error('[ROUTE] OSRM direct also failed:', err.message);
      return {
         coordinates:     [from, to],
         distance:        'Direct',
         duration:        'N/A',
         steps:           [],
         summary:         'Offline — straight-line path shown',
         sacredWaypoints: [],
         source:          'FALLBACK_STRAIGHT',
      };
   }
};

/**
 * Fetch sacred waypoints for a temple from the backend.
 * @param {string} sector - Temple sector ID
 */
export const fetchSacredWaypoints = async (sector) => {
   try {
      const res = await fetch(`${BASE_URL}/api/route/waypoints/${sector}`, {
         signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
         const data = await res.json();
         return data.waypoints || [];
      }
   } catch (err) {
      console.warn('[ROUTE] Waypoints fetch failed:', err.message);
   }
   return [];
};

/**
 * Plans a sequential route between a list of pilgrimage sites.
 */
export const planTripRoute = async (sites, sector = '') => {
   const points = sites.map(s => s.coords);
   return await fetchRoadRoute(points, 'driving', sector);
};

// ── Geocode cache (instant repeat lookups for the session) ──
const geocodeCache = new Map();
const roundCoord = (v) => Math.round(v * 1000) / 1000; // ~111 m grid → great hit rate

/**
 * Reverse geocode coordinates to a human-readable name.
 * Priority: 1) client cache (instant)  2) backend proxy (fast, 10-min server cache)  3) Nominatim direct
 */
export const reverseGeocode = async (lat, lng) => {
   const key = `${roundCoord(lat)},${roundCoord(lng)}`;

   // 1. Client-side instant cache
   if (geocodeCache.has(key)) return geocodeCache.get(key);
   const save = (name) => { geocodeCache.set(key, name); return name; };

   // 2. Backend proxy (has its own 10-min server cache — much faster on repeat)
   try {
      const res = await fetch(`${BASE_URL}/api/geocode/reverse?lat=${lat}&lng=${lng}`, {
         signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
         const data = await res.json();
         if (data?.name) return save(data.name);
      }
   } catch (_) {}

   // 3. Nominatim direct (slower, zoom=16 is faster than 18)
   try {
      const res = await fetch(
         `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
         { headers: { 'Accept-Language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(7000) }
      );
      if (res.ok) {
         const data = await res.json();
         if (data) {
            const addr = data.address || {};
            const name =
               addr.amenity || addr.tourism || addr.historic || addr.leisure ||
               addr.place || data.name || addr.road || addr.pedestrian ||
               addr.village || addr.suburb || addr.neighbourhood || addr.town || addr.city;
            if (name) return save(name);
            if (data.display_name) {
               const parts = data.display_name.split(',').map(p => p.trim()).filter(p => p && !/^\d+$/.test(p));
               return save(parts.slice(0, 2).join(', '));
            }
         }
      }
   } catch (err) {
      console.warn('[GEOCODE] All geocode attempts failed:', err.message);
   }
   return save('Selected Location');
};
