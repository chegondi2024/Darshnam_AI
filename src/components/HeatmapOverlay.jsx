import React, { useEffect, useState, useRef, memo } from 'react';
import { Circle, Tooltip } from 'react-leaflet';

const baseUrl = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';

const colorForStatus = (status) => {
  if (!status) return '#10b981';
  if (status === 'CRITICAL' || status === 'FULL') return '#ef4444';
  if (status === 'HEAVY' || status === 'LIMITED') return '#f97316';
  if (status === 'MODERATE') return '#eab308';
  return '#10b981';
};

const HeatmapOverlay = memo(function HeatmapOverlay({ sector, enabled = true, pollInterval = 10000 }) {
  const [nodes, setNodes] = useState([]);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const fetchNodes = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/live-all?sector=${encodeURIComponent(sector || '')}`);
        if (!res.ok) return;
        const data = await res.json();
        // Expecting array of nodes: { id, lat, lng, status, wait }
        if (mounted.current) setNodes(Array.isArray(data) ? data : (data.nodes || []));
      } catch (e) {
        // ignore
      }
    };

    fetchNodes();
    const id = setInterval(fetchNodes, pollInterval);
    return () => { mounted.current = false; clearInterval(id); };
  }, [sector, pollInterval]);

  if (!enabled || !nodes || !nodes.length) return null;

  return (
    <>
      {nodes.map((n) => {
        const lat = n.lat || (n.coords && n.coords[0]);
        const lng = n.lng || (n.coords && n.coords[1]);
        if (!lat || !lng) return null;
        const status = n.status || (n.info && n.info.status) || 'NORMAL';
        const radius = Math.min(800, (n.wait && Number(n.wait) * 60) || 200);
        const color = colorForStatus(status);
        return (
          <Circle key={`hm-${n.id || `${lat}-${lng}`}`} center={[lat, lng]} radius={radius} pathOptions={{ fillColor: color, fillOpacity: 0.18, color, weight: 1, opacity: 0.35 }}>
            <Tooltip direction="top" className="bg-slate-900 text-white font-bold">
              <div style={{ minWidth: 120 }}>
                <div style={{ fontWeight: 800 }}>{n.name || n.id || 'Node'}</div>
                <div style={{ fontSize: 12 }}>{status} • Wait: {n.wait ? `${n.wait}m` : 'N/A'}</div>
              </div>
            </Tooltip>
          </Circle>
        );
      })}
    </>
  );
});

export default HeatmapOverlay;
