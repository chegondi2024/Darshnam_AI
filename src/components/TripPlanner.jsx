import React, { useState, useEffect } from 'react';

const TripPlanner = ({ isOpen = true, onClose = () => {} }) => {
  const [query, setQuery] = useState('2-day bike trip near Vizag under 5000');
  const [origin, setOrigin] = useState('Vizag');
  const [destination, setDestination] = useState('Araku');
  const [days, setDays] = useState(2);
  const [budget, setBudget] = useState(5000);
  const [vehicle, setVehicle] = useState('bike');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [navIndex, setNavIndex] = useState(0);
  const [navigating, setNavigating] = useState(false);
  const [showFallbackOption, setShowFallbackOption] = useState(false);
  const [backendOk, setBackendOk] = useState(null);
  const [backendMsg, setBackendMsg] = useState('Checking backend...');

  useEffect(() => {
    let cancelled = false;
    const backendUrl = `${location.protocol}//${location.hostname}:5000`;
    const check = async () => {
      try {
        const res = await fetch(`${backendUrl}/__ping`);
        if (!res.ok) throw new Error(`status:${res.status}`);
        const js = await res.json();
        if (!cancelled) { setBackendOk(true); setBackendMsg(`Backend OK — ${js.timestamp || ''}`); }
      } catch (e) {
        if (!cancelled) { setBackendOk(false); setBackendMsg('Backend unreachable (check server)'); }
      }
    };
    check();
    return () => { cancelled = true; };
  }, []);

  const submit = async (e) => {
    e && e.preventDefault();
    setLoading(true); setError(null); setResult(null);
    try {
      const body = { query, origin, destination, days, budget, vehicle };
      const res = await fetch('/api/trip/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const js = await res.json();
      if (!js.ok) {
        setError(js.message || js.error || 'Plan failed');
      } else {
        setResult(js);
      }
    } catch (err) { setError(String(err)); }
    setLoading(false);
  };

  const geocodeToLatLon = async (place) => {
    try {
      const q = encodeURIComponent(place);
      const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const js = await res.json();
      if (!js || !js[0]) return null;
      return { lat: parseFloat(js[0].lat), lon: parseFloat(js[0].lon) };
    } catch (e) { return null; }
  };

  const visualizeOnMap = async () => {
    setError(null);
    // If no result, perform a plan request first
    if (!result) {
      await submit();
    }
    // try backend-provided route first
    try {
      const coords = result && result.plan && result.plan.route && result.plan.route.features && result.plan.route.features[0] && result.plan.route.features[0].geometry && result.plan.route.features[0].geometry.coordinates;
      if (coords && Array.isArray(coords) && coords.length > 0) {
        const points = coords.map(c => [c[1], c[0]]);
        try { window.__lastDarshanEvent = { source: 'tripplanner', map_commands: [{ action: 'draw_route', points, zoom: 13 }] }; } catch(e){}
        window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'draw_route', points, zoom: 13 }] } }));
        return;
      }
    } catch (e) {
      console.warn('backend route parse failed', e);
    }

    // If backend had no geometry, show fallback option to user
    setShowFallbackOption(true);
    setError('No ORS route geometry available. Use fallback straight-line route or add ORS key to server.');
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[40000] flex items-center justify-center bg-black/60 p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl p-6 selectable">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black">Trip Planner</h3>
          <div className="flex gap-2">
            <button onClick={() => { setQuery(''); setOrigin(''); setDestination(''); setResult(null); }} className="px-3 py-1 bg-slate-100 rounded">Clear</button>
            <button onClick={onClose} className="px-3 py-1 bg-rose-100 rounded">Close</button>
          </div>
        </div>

        <form onSubmit={submit} className="grid grid-cols-2 gap-3 mb-4">
          <div className="col-span-2">
            <label className="text-xs font-semibold">Natural language request</label>
            <input value={query} onChange={e => setQuery(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold">Origin</label>
            <input value={origin} onChange={e => setOrigin(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold">Destination</label>
            <input value={destination} onChange={e => setDestination(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold">Days</label>
            <input type="number" value={days} onChange={e => setDays(Number(e.target.value))} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold">Budget (₹)</label>
            <input type="number" value={budget} onChange={e => setBudget(Number(e.target.value))} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="text-xs font-semibold">Vehicle</label>
            <select value={vehicle} onChange={e => setVehicle(e.target.value)} className="w-full px-3 py-2 border rounded">
              <option value="bike">Bike</option>
              <option value="scooter">Scooter</option>
              <option value="car">Car</option>
            </select>
          </div>
        </form>

        <div className="flex items-center gap-3">
          <button onClick={submit} className="px-4 py-2 bg-indigo-600 text-white rounded font-bold" disabled={loading}>{loading ? 'Planning...' : 'Plan Trip'}</button>
          <button onClick={() => { setOrigin('Vizag'); setDestination('Araku'); setQuery('2-day bike trip near Vizag under 5000'); }} className="px-3 py-2 bg-slate-100 rounded">Example</button>
          <button onClick={visualizeOnMap} className="px-3 py-2 bg-emerald-100 rounded" disabled={loading}>Visualize on Map</button>
          <button onClick={() => {
            const o = encodeURIComponent(origin || (result && result.plan && result.plan.origin && result.plan.origin.query) || '');
            const d = encodeURIComponent(destination || (result && result.plan && result.plan.destination && result.plan.destination.query) || '');
            const url = `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${d}&travelmode=driving`;
            window.open(url, '_blank');
          }} className="px-3 py-2 bg-slate-100 rounded">Open in Google Maps</button>
        </div>

        <div className="mt-3">
          <div className="text-sm">
            <span className={`inline-block mr-2 w-2 h-2 rounded-full ${backendOk === null ? 'bg-yellow-400' : backendOk ? 'bg-green-500' : 'bg-rose-500'}`}></span>
            <span className="text-xs text-slate-600">{backendMsg}</span>
            <button onClick={async () => {
              setBackendMsg('Checking...'); setBackendOk(null);
              try { const r = await fetch(`${location.protocol}//${location.hostname}:5000/__ping`); if (!r.ok) throw new Error('bad'); const j = await r.json(); setBackendOk(true); setBackendMsg(`Backend OK — ${j.timestamp || ''}`); } catch (e) { setBackendOk(false); setBackendMsg('Backend unreachable (check server)'); }
            }} className="ml-3 text-xs text-indigo-600 underline">Re-check</button>
          </div>
        </div>

        {error && (<div className="mt-4 text-sm text-rose-600">{error}</div>)}
        {showFallbackOption && (
          <div className="mt-3">
            <button onClick={async () => {
              setError(null); setShowFallbackOption(false);
              try {
                const srcPlace = (result && result.plan && result.plan.origin && result.plan.origin.query) || origin || '';
                const dstPlace = (result && result.plan && result.plan.destination && result.plan.destination.query) || destination || '';
                if (!srcPlace || !dstPlace) return setError('No origin/destination available for fallback route.');
                const [s, d] = await Promise.all([geocodeToLatLon(srcPlace), geocodeToLatLon(dstPlace)]);
                if (!s || !d) return setError('Geocoding failed for origin or destination (fallback).');
                const points = [[s.lat, s.lon], [d.lat, d.lon]];
                try { window.__lastDarshanEvent = { source: 'tripplanner', map_commands: [{ action: 'draw_route', points, zoom: 10 }] }; } catch(e){}
                window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'draw_route', points, zoom: 10 }] } }));
                setBackendMsg('Drew fallback straight-line route (no ORS geometry)');
              } catch (e) { console.error(e); setError('Failed to create fallback route'); }
            }} className="px-3 py-2 bg-amber-100 rounded">Use fallback straight-line route</button>
          </div>
        )}

        {result && (
          <div className="mt-4 space-y-4">
            <div className="bg-slate-50 p-3 rounded"> 
              <div className="font-bold">Plan Summary</div>
              <pre className="text-sm overflow-x-auto p-2">{JSON.stringify(result.plan, null, 2)}</pre>
            </div>
            {result.plan && result.plan.pois && (
              <div className="bg-slate-50 p-3 rounded">
                <div className="font-bold mb-2">Nearby POIs</div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  {['start','mid','end'].map(k => (
                    <div key={k} className="p-2 bg-white rounded border">
                      <div className="font-semibold capitalize">{k === 'mid' ? 'Along route' : (k === 'start' ? 'Origin' : 'Destination')}</div>
                      {(result.plan.pois[k] || []).length === 0 && (<div className="text-xs text-slate-400">No POIs found</div>)}
                      <ul className="mt-2 space-y-1">
                        {(result.plan.pois[k] || []).map(p => (
                          <li key={p.id} className="text-xs">
                            <div className="font-medium">{p.name}</div>
                            <div className="text-slate-500">{p.type} • {p.lat.toFixed(4)}, {p.lon.toFixed(4)}</div>
                            <div className="mt-1"><a className="text-indigo-600" href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=16/${p.lat}/${p.lon}`} target="_blank" rel="noreferrer">Open in OSM</a></div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="bg-white p-3 rounded border">
              <div className="font-bold mb-2">AI Itinerary</div>
              {result.assembled ? (
                <pre className="text-sm overflow-x-auto p-2">{JSON.stringify(result.assembled, null, 2)}</pre>
              ) : (
                <div className="text-sm text-slate-500">No assembled itinerary available. Use OpenAI keys for richer output.</div>
              )}
            </div>
            {result.plan && result.plan.nav_steps && result.plan.nav_steps.length > 0 && (
              <div className="bg-white p-3 rounded border">
                <div className="flex items-center justify-between">
                  <div className="font-bold">Turn-by-turn Navigation</div>
                  <div className="flex gap-2">
                    {!navigating ? (
                      <button onClick={() => { setNavigating(true); setNavIndex(0); try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'draw_route', points: (result.plan.route && result.plan.route.features && result.plan.route.features[0] && result.plan.route.features[0].geometry && result.plan.route.features[0].geometry.coordinates) ? result.plan.route.features[0].geometry.coordinates.map(c=>[c[1],c[0]]) : [] }, { action: 'set_view', center: ((result.plan.nav_steps && result.plan.nav_steps[0] && result.plan.nav_steps[0].latlon) ? [result.plan.nav_steps[0].latlon.lat, result.plan.nav_steps[0].latlon.lon] : null), zoom: 14 }] } })); } catch(e){} }}>Start Navigation</button>
                    ) : (
                      <button onClick={() => { setNavigating(false); setNavIndex(0); try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'request-map-reset' }] } })); } catch(e){} }}>End</button>
                    )}
                  </div>
                </div>
                {navigating && (
                  <div className="mt-3">
                    <div className="text-sm font-semibold">Step {navIndex+1} / {result.plan.nav_steps.length}</div>
                    <div className="mt-2 p-2 bg-slate-50 rounded">{(result.plan.nav_steps[navIndex] && result.plan.nav_steps[navIndex].instruction) || 'No instruction'}</div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => {
                        const ni = Math.max(0, navIndex-1); setNavIndex(ni);
                        const s = result.plan.nav_steps[ni]; if (s && s.latlon) {
                          try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'set_view', center: [s.latlon.lat, s.latlon.lon], zoom: 16 }] } })); } catch(e){}
                        }
                      }} disabled={navIndex===0}>Prev</button>
                      <button onClick={() => {
                        const ni = Math.min(result.plan.nav_steps.length-1, navIndex+1); setNavIndex(ni);
                        const s = result.plan.nav_steps[ni]; if (s && s.latlon) {
                          try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail: { map_commands: [{ action: 'set_view', center: [s.latlon.lat, s.latlon.lon], zoom: 16 }] } })); } catch(e){}
                        }
                      }} disabled={navIndex>=result.plan.nav_steps.length-1}>Next</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default TripPlanner;
