import React, { useEffect, useState, useRef } from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import { tirupatiNodes } from '../data/tirupatiNodes';
import hubOverrides from '../data/hubOverrides.json';
import poiOverrides from '../data/poiOverrides.json';
import groqSambanovaOverrides from '../data/groq_sambanova_poiOverrides.json';
import overpassOverrides from '../data/overpass_poiOverrides.json';
import templeImportPOIs from '../data/templePOIs.import.json';
import { fetchTempleKnowledgeCached } from '../services/liveDataService';

const baseUrl = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';

const getPoiCategory = (name) => {
  const n = (name || '').toLowerCase();
  if (n.includes('water') || n.includes('toilet') || n.includes('washroom') || n.includes('restroom') || n.includes('drinking')) {
    return { icon: '💧', color: '#3b82f6', bg: 'bg-blue-500/10 border-blue-500/30' };
  }
  if (n.includes('prasadam') || n.includes('annaprasadam') || n.includes('food') || n.includes('canteen') || n.includes('dining') || n.includes('meals') || n.includes('kitchen')) {
    return { icon: '🍚', color: '#f59e0b', bg: 'bg-amber-500/10 border-amber-500/30' };
  }
  if (n.includes('parking') || n.includes('garage') || n.includes('stand')) {
    return { icon: '🚗', color: '#64748b', bg: 'bg-slate-500/10 border-slate-500/30' };
  }
  if (n.includes('pac') || n.includes('hall') || n.includes('choultry') || n.includes('locker') || n.includes('room') || n.includes('cottage') || n.includes('stay') || n.includes('guest')) {
    return { icon: '🔑', color: '#10b981', bg: 'bg-emerald-500/10 border-emerald-500/30' };
  }
  if (n.includes('medical') || n.includes('hospital') || n.includes('dispensary') || n.includes('first aid') || n.includes('health') || n.includes('clinic')) {
    return { icon: '🏥', color: '#f43f5e', bg: 'bg-rose-500/10 border-rose-500/30' };
  }
  if (n.includes('transit') || n.includes('bus') || n.includes('station') || n.includes('stop') || n.includes('railway')) {
    return { icon: '🚌', color: '#0ea5e9', bg: 'bg-sky-500/10 border-sky-500/30' };
  }
  if (n.includes('temple') || n.includes('shrine') || n.includes('deity') || n.includes('gopuram') || n.includes('darshan') || n.includes('kalyanakatta')) {
    return { icon: '🕉️', color: '#6366f1', bg: 'bg-indigo-500/10 border-indigo-500/30' };
  }
  return { icon: '📍', color: '#6366f1', bg: 'bg-indigo-500/10 border-indigo-500/30' };
};

// Use a single shared Google-style POI SVG for consistency with basemap.
const createPoiIcon = (name) => {
  // If you prefer the colorful emoji markers, use the divIcon block above instead.
  // For consistent basemap-like markers we use a small SVG in public/icons.
  return L.icon({
    iconUrl: '/icons/google-poi.svg',
    iconSize: [32, 44],
    iconAnchor: [16, 42],
    popupAnchor: [0, -44],
    className: 'google-poi-icon'
  });
};

export default function MapPOILayer({ sector, onNavigate }) {
  const [pois, setPois] = useState([]);
  const mounted = useRef(true);

  const normalizeCoords = (raw) => {
    if (!raw) return null;
    if (Array.isArray(raw) && raw.length >= 2 && typeof raw[0] === 'number' && typeof raw[1] === 'number') return [raw[0], raw[1]];
    if (raw && typeof raw === 'object') {
      if (typeof raw.lat === 'number' && typeof raw.lng === 'number') return [raw.lat, raw.lng];
      if (typeof raw.latitudeCenter === 'number' && typeof raw.longitudeCenter === 'number') return [raw.latitudeCenter, raw.longitudeCenter];
      if (typeof raw.latitude === 'number' && typeof raw.longitude === 'number') return [raw.latitude, raw.longitude];
    }
    if (typeof raw === 'string' && raw.includes(',')) {
      const parts = raw.split(',').map(s => Number(s.trim()));
      if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) return [parts[0], parts[1]];
    }
    return null;
  };

  useEffect(() => {
    mounted.current = true;
    const load = async () => {
      try {
        const data = await fetchTempleKnowledgeCached(sector || '');
        // Normalize server response formats: some endpoints return { id,name,coordinates } directly
        let candidates = [];
        if (!data) candidates = [];
        else if (Array.isArray(data?.pois)) candidates = data.pois;
        else if (Array.isArray(data?.nodes)) candidates = data.nodes;
        else if (Array.isArray(data?.darshan_details?.poi_list)) candidates = data.darshan_details.poi_list;
        else if (data && (Array.isArray(data.coordinates) || data.coordinates)) {
          // server returned a single object describing the temple
          candidates = [{ id: data.id || data.name || 'node-0', name: data.name || data.title || data.id, coords: data.coordinates || data.coords || null, raw: data }];
        } else {
          candidates = [];
        }
        // If server returned nothing and we're viewing Tirupati, merge local tirupatiNodes
        let merged = candidates || [];
        if ((!merged || merged.length === 0) && sector && sector.toLowerCase().includes('tirupati')) {
          merged = [...(merged || []), ...tirupatiNodes.map(n => ({ id: n.id, name: n.name, coords: n.coords, raw: n }))];
        } else if (sector && sector.toLowerCase().includes('tirupati')) {
          // also merge/override PAC entries from local list to ensure plus-code accuracy
          const existingIds = new Set((merged || []).map(m => (m.id || '').toLowerCase()));
          const extras = tirupatiNodes.filter(n => !existingIds.has(String(n.id).toLowerCase())).map(n => ({ id: n.id, name: n.name, coords: n.coords, raw: n }));
          merged = [...merged, ...extras];
        }
        // Merge groq/sambanova overrides first (highest priority), then poiOverrides (Nominatim)
        // Also merge any user-imported temple POIs (highest priority for temple markers)
        try {
          if (Array.isArray(templeImportPOIs) && templeImportPOIs.length > 0) {
            const importIds = new Set(templeImportPOIs.map(x => String(x.id || x.name).toLowerCase()));
            const imported = templeImportPOIs.map(x => ({ id: x.id || x.name, name: x.name, coords: x.coords || x.latitude && x.longitude ? [x.latitude, x.longitude] : x.coords, raw: x }));
            // Put imported entries first, then keep merged entries that are not overridden by import
            merged = [...imported, ...(merged || []).filter(m => !importIds.has(String(m.id || m.name).toLowerCase()))];
          }
        } catch (e) { /* ignore missing import during build */ }

        // Merge groq/sambanova overrides next
        try {
          const gpo = groqSambanovaOverrides && groqSambanovaOverrides[sector];
          if (Array.isArray(gpo) && gpo.length > 0) {
            const existingIds = new Set((merged || []).map(m => (m.id || '').toLowerCase()));
            const extras = gpo.filter(x => !existingIds.has(String(x.id || x.name).toLowerCase())).map(x => ({ id: x.id || x.name, name: x.name, coords: x.coords || x.location || x.coords, raw: x }));
            merged = [...merged, ...extras];
          }
        } catch (e) { /* ignore missing file during build */ }

        // Merge overpass (OSM) overrides next, then poiOverrides (Nominatim)
        try {
          const opo = overpassOverrides && overpassOverrides[sector];
          if (Array.isArray(opo) && opo.length > 0) {
            const existingIds = new Set((merged || []).map(m => (m.id || '').toLowerCase()));
            const extras = opo.filter(x => !existingIds.has(String(x.id || x.name).toLowerCase())).map(x => ({ id: x.id || x.name, name: x.name, coords: x.coords, raw: x }));
            merged = [...merged, ...extras];
          }
        } catch (e) { /* ignore missing file during build */ }

        // Merge poiOverrides for this sector (adds hospitals/parking/etc resolved via Nominatim)
        try {
          const po = poiOverrides && poiOverrides[sector];
          if (Array.isArray(po) && po.length > 0) {
            const existingIds = new Set((merged || []).map(m => (m.id || '').toLowerCase()));
            const extras = po.filter(x => !existingIds.has(String(x.id || x.name).toLowerCase())).map(x => ({ id: x.id || x.name, name: x.name, coords: x.coords, raw: x }));
            merged = [...merged, ...extras];
          }
        } catch (e) { /* ignore missing file during build */ }

        if (mounted.current) {
          const shortSector = (sector || '').toLowerCase().split('_')[0];
          setPois((merged||[]).map((p, i) => {
            const rawCoords = p.coords || p.location || (p.lat && p.lng ? [p.lat, p.lng] : null);
            let coords = normalizeCoords(rawCoords);
            // Apply hub override: if override exists for this sector and POI looks like the main temple, snap to center
            const ov = hubOverrides && hubOverrides[sector];
            const nameLower = (p.name || p.title || '').toLowerCase();
            if (ov && Array.isArray(ov.center) && ov.center.length === 2) {
              if (!coords) coords = ov.center;
              else if (nameLower.includes(shortSector) || nameLower.includes('temple') || nameLower.includes('swamy') || nameLower.includes('shrine') ) {
                coords = ov.center;
              }
            }
            return {
              id: p.id || p.name || `poi-${i}`,
              name: p.name || p.title || p.id,
              coords: normalizeCoords(coords) || null,
              raw: p
            };
          }));
        }
      } catch (e) { /* ignore */ }
    };
    load();
    return () => { mounted.current = false; };
  }, [sector]);

  const startBooking = async (poi) => {
    try {
      const res = await fetch(`${baseUrl}/api/ai/booking-helper`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sector, poi: poi.raw || poi.id })
      });
      const j = await res.json();
      window.dispatchEvent(new CustomEvent('darshan:booking-response', { detail: { poi: poi.id, result: j } }));
      if (j && j.ok && j.booking && Object.keys(j.booking).length > 0) {
        alert(`Booking guidance: ${JSON.stringify(j.booking)}`);
      } else {
        alert(`No booking guidance available. Response: ${JSON.stringify(j)}`);
      }
    } catch (e) {
      alert('Booking helper failed');
    }
  };

  if (!pois || pois.length === 0) return null;

  return (
    <>
      {pois.map(p => {
        if (!p.coords || p.coords.length < 2) return null;
        const cat = getPoiCategory(p.name);
        const iconKey = (cat && cat.icon) ? cat.icon : '📍';
        // map chosen emoji/category to our icon filenames
        const iconMap = {
          '🕉️': '/icons/poi-temple.svg',
          '🚗': '/icons/poi-parking.svg',
          '🍚': '/icons/poi-food.svg',
          '💧': '/icons/poi-water.svg',
          '🏥': '/icons/poi-medical.svg',
          '🔑': '/icons/poi-pac.svg',
          '📍': '/icons/poi-default.svg'
        };
        const iconUrl = iconMap[iconKey] || '/icons/poi-default.svg';
        const markerIcon = L.icon({ iconUrl, iconSize: [32,44], iconAnchor: [16,42], popupAnchor: [0,-44] });
        const display = (p.raw && (p.raw.displayName || p.raw.display_name)) || p.displayName || p.name;
        const source = (p.raw && (p.raw.source || p.raw.__source)) || p.source || (p.raw && p.raw._source) || null;

        return (
          <Marker key={`poi-${p.id}`} position={p.coords} icon={markerIcon}>
            <Popup className="sacred-popup">
              <div className="flex flex-col gap-3 min-w-[240px] p-1 font-sans">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${cat.bg}`} style={{ borderColor: cat.color }}>
                    <span className="text-base">{cat.icon}</span>
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-[12px] font-black text-slate-900 leading-tight uppercase tracking-tight truncate">{display}</span>
                    <span className="text-[9px] text-slate-500 truncate">{p.name !== display ? p.name : ''}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">{sector?.replace('_', ' ')}{source ? ` · ${source}` : ''}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => onNavigate && onNavigate(p.coords, p.name)}
                    className="flex-1 px-3 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-black text-[9px] uppercase tracking-wider rounded-xl shadow-md transition-all border border-indigo-400/20 cursor-pointer"
                  >
                    🚀 Navigate
                  </button>
                  <button
                    onClick={() => startBooking(p)}
                    className="px-3 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-[9px] uppercase tracking-wider rounded-xl shadow-md transition-all border border-amber-400/20 cursor-pointer"
                  >
                    🎟️ Book
                  </button>
                </div>

                <button
                  onClick={() => {
                    const event = new CustomEvent('darshan:temple-clicked', {
                      detail: { name: p.name, id: p.id }
                    });
                    window.dispatchEvent(event);
                  }}
                  className="w-full px-3 py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-black text-[9px] uppercase tracking-wider rounded-xl shadow-md transition-all border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  💬 Ask AI About This
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
   );
}
