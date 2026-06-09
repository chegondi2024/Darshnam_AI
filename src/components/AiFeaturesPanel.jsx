import React, { useState } from 'react';
import FeatureCard from './FeatureCard';

const AiFeaturesPanel = ({ onClose }) => {
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);
  const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';

  const call = async (method, path, opts) => {
    setLoading(true);
    setOut(null);
    try {
      const url = `${base.replace(/\/$/, '')}${path}`;
      const r = await fetch(url, opts);
      const text = await r.text();
      try {
        const j = JSON.parse(text);
        setOut({ url, status: r.status, body: j });
      } catch (e) {
        setOut({ url, status: r.status, bodyText: text });
      }
    } catch (e) {
      setOut({ error: String(e) });
    }
    setLoading(false);
  };

  const invokeDevotee = async (feature, input = {}) => {
    setLoading(true);
    setOut(null);
    try {
      const url = `${base.replace(/\/$/, '')}/api/ai/devotee`;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ feature, input }) });
      const j = await r.json().catch(async () => {
        const txt = await r.text();
        return { text: txt };
      });
      setOut({ url, status: r.status, body: j });

      // dispatch map commands when parsed content contains route or pois
      const parsed = j && (j.parsed || j.body?.parsed || j.plan || j.parsed);
      if (parsed) {
        // route present
        const route = parsed.plan && parsed.plan.route ? parsed.plan.route : parsed.route ? parsed.route : null;
        if (route && route.features && route.features[0] && route.features[0].geometry && route.features[0].geometry.coordinates) {
          const coords = route.features[0].geometry.coordinates.map(c => [c[1], c[0]]);
          const detail = { map_commands: [{ action: 'draw_route', points: coords, zoom: 14 }] };
          try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail })); } catch (e) { }
        }

        // POIs present
        const pois = parsed.pois || parsed.body?.pois || null;
        if (Array.isArray(pois) && pois.length > 0) {
          const first = pois[0];
          if (first.lat && first.lon) {
            const detail = { map_commands: [{ action: 'set_view', center: [first.lat, first.lon], zoom: 16, label: first.name }] };
            try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail })); } catch (e) { }
          }
        }
      }
    } catch (e) {
      setOut({ error: String(e) });
    }
    setLoading(false);
  };

  return (
    <div className="fixed left-6 top-24 z-[25000] w-96 bg-white rounded-2xl p-4 shadow-xl border">
      <div className="flex items-center justify-between mb-3">
        <div className="font-bold">AI Features (dev)</div>
        <div className="flex gap-2">
          <FeatureCard title="Quick Guide" desc="Short prayers, mantras and ritual steps" onClick={() => invokeDevotee('quick_guide', { sector: 'tirupati', lang: 'en' })} />
          <FeatureCard title="Itinerary" desc="Personalized day-by-day visit plan" onClick={() => invokeDevotee('personal_itinerary', { input: { origin: 'Vizag', destination: 'Araku', days: 2 }, sector: 'tirupati' })} />
          <FeatureCard title="Prayers" desc="Generate short prayers / arti text" onClick={() => invokeDevotee('prayer_generator', { input: { name: 'Devotee' }, sector: 'tirupati' })} />
          <FeatureCard title="Panchangam" desc="Local tithi/muhurta and auspicious times" onClick={() => invokeDevotee('panchangam', { input: { location: 'Tirupati,IN' }, sector: 'tirupati' })} />
          <FeatureCard title="Facilities" desc="Find nearby cloakrooms / toilets / lodging" onClick={() => invokeDevotee('facility_finder', { input: { lat: 13.6833, lon: 79.3474 }, sector: 'tirupati' })} />
          <button className="text-xs px-2 py-1" onClick={() => call('GET','/api/ai/recommend-pois?sector=tirupati')}>POIs</button>
          <button className="text-xs px-2 py-1" onClick={() => call('GET','/api/ai/heatmap?sector=tirupati')}>Heatmap</button>
          <button className="text-xs px-2 py-1" onClick={() => call('POST','/api/ai/plan-route', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ stops:[{name:'Start',coords:[13.6833,79.3474]},{name:'Goal',coords:[13.69,79.35]}] }) })}>Plan</button>
          <button className="text-xs px-2 py-1" onClick={() => call('POST','/api/ai/booking-autofill', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ name: 'Test Pilgrim', phone: '9999999999' }) })}>Autofill</button>
        </div>
      </div>
        <div className="h-40 overflow-auto bg-slate-50 p-2 rounded">
        {loading && <div className="text-sm text-slate-500">Loading…</div>}
        {!loading && !out && <div className="text-sm text-slate-400">No data yet — press a button.</div>}
        {!loading && out && (
          <div>
            <div className="text-xs text-slate-600 mb-2">{out.url} — status {out.status}</div>
            {out.body && out.body.parsed ? (
              <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(out.body.parsed, null, 2)}</pre>
            ) : out.body ? (
              <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(out.body, null, 2)}</pre>
            ) : out.bodyText ? (
              <pre className="text-xs whitespace-pre-wrap">{out.bodyText}</pre>
            ) : (
              <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(out, null, 2)}</pre>
            )}
          </div>
        )}
      </div>
      <div className="mt-3 flex justify-end">
        <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default AiFeaturesPanel;
