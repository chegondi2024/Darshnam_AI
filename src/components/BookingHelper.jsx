import React, { useEffect, useState } from 'react';
import { X, Globe } from 'lucide-react';

const BookingHelper = ({ open, onClose, sectorId }) => {
  const [booking, setBooking] = useState(null);
  const [rawResp, setRawResp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastAttempt, setLastAttempt] = useState(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setRawResp(null);
    setBooking(null);
    setLastAttempt(null);

    const sector = encodeURIComponent(sectorId || 'tirupati');
    const relativeUrl = `/api/ai/booking-helper?sector=${sector}`;
    // Use VITE_API_URL when available; otherwise default to localhost:5000 for local dev
    const envBase = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';

    async function fetchAndStore(url, opts = undefined) {
      try {
        const r = await fetch(url, opts);
        const text = await r.text();
        let parsed = null;
        try { parsed = JSON.parse(text); } catch (e) { parsed = { _text: text }; }
        const respObj = { url, status: r.status, ok: r.ok, body: parsed };
        if (!cancelled) {
          setRawResp(respObj);
          setBooking(parsed.booking || parsed);
          setLastAttempt({ url, opts, success: r.ok });
        }
        return r.ok;
      } catch (err) {
        if (!cancelled) setRawResp({ url, error: String(err) });
        if (!cancelled) setLastAttempt({ url, opts, success: false, error: String(err) });
        return false;
      }
    }

    (async () => {
      // Prefer backend defined by VITE_API_URL to avoid dev-server/service-worker routing issues
      let ok = false;
      if (envBase) {
        const url = `${envBase.replace(/\/$/, '')}/api/ai/booking-helper?sector=${sector}`;
        ok = await fetchAndStore(url);
      }
      if (!ok) {
        // Fallback to relative path (may be proxied by Vite)
        ok = await fetchAndStore(relativeUrl);
      }
      if (!cancelled) setLoading(false);
    })();

    return () => { cancelled = true; };
  }, [open, sectorId]);

  async function retryFetch(post = false) {
    setLoading(true);
    setRawResp(null);
    setBooking(null);
    setLastAttempt(null);

    const sector = encodeURIComponent(sectorId || 'tirupati');
    const relativeUrl = `/api/ai/booking-helper${post ? '' : '?sector=' + sector}`;
    const envBase = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL) : '';

    async function run(url, opts) {
      try {
        const r = await fetch(url, opts);
        const text = await r.text();
        let parsed = null;
        try { parsed = JSON.parse(text); } catch (e) { parsed = { _text: text }; }
        const respObj = { url, status: r.status, ok: r.ok, body: parsed };
        setRawResp(respObj);
        setBooking(parsed.booking || parsed);
        setLastAttempt({ url, opts, success: r.ok });
        return r.ok;
      } catch (err) {
        setRawResp({ url, error: String(err) });
        setLastAttempt({ url, opts, success: false, error: String(err) });
        return false;
      }
    }

    let ok = false;
    if (post) {
      ok = await run(relativeUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sector }) });
      if (!ok && envBase) {
        const url = `${envBase.replace(/\/$/, '')}/api/ai/booking-helper`;
        await run(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sector }) });
      }
    } else {
      ok = await run(relativeUrl);
      if (!ok && envBase) {
        const url = `${envBase.replace(/\/$/, '')}/api/ai/booking-helper?sector=${sector}`;
        await run(url);
      }
    }

    setLoading(false);
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9030] bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="max-w-lg w-full bg-white rounded-2xl p-6 shadow-xl" onClick={e=>e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-black flex items-center gap-2"><Globe size={18} /> Booking Helper</h3>
          <button onClick={onClose} className="p-2 rounded-md text-slate-500 hover:text-slate-900"><X size={18} /></button>
        </div>
        <div className="mt-4 text-sm text-slate-700">
          {loading && <div>Fetching booking guidance…</div>}
          {!loading && (!booking || (Object.keys(booking).length === 0 && booking.constructor === Object)) && (
            <div>
              <div>No booking guidance available.</div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => retryFetch(false)} className="px-3 py-2 bg-slate-100 rounded-md text-sm">Retry GET</button>
                <button onClick={() => retryFetch(true)} className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm">Try POST</button>
                <button onClick={() => { console.log('BookingHelper rawResp', rawResp, 'lastAttempt', lastAttempt); alert('Debug logged to console'); }} className="px-3 py-2 bg-slate-100 rounded-md text-sm">Log debug</button>
              </div>
              {rawResp && (
                <div className="mt-2">
                  <div className="text-xs text-slate-500 mb-1">Raw response / debug</div>
                  <pre className="bg-slate-50 p-3 rounded text-xs max-h-40 overflow-auto">{rawResp && rawResp.body && rawResp.body._text ? rawResp.body._text : JSON.stringify(rawResp, null, 2)}</pre>
                </div>
              )}
              {lastAttempt && (
                <div className="mt-2 text-xs text-slate-500">Last attempt: {lastAttempt.url} — success: {String(lastAttempt.success)}</div>
              )}
            </div>
          )}
          {!loading && booking && (
            <div className="space-y-3">
              {booking.comparison && (
                <div>
                  <div className="text-sm font-bold">Online vs Offline</div>
                  <div className="bg-slate-50 p-3 rounded mt-2">{booking.comparison}</div>
                </div>
              )}

              {booking.step_by_step && (
                <div>
                  <div className="text-sm font-bold">Step-by-step Booking</div>
                  <pre className="bg-white border p-3 rounded mt-2 text-[13px] whitespace-pre-wrap">{booking.step_by_step}</pre>
                </div>
              )}

              {booking.links && booking.links.length > 0 && (
                <div>
                  <div className="text-sm font-bold">Quick Links</div>
                  <ul className="mt-2 space-y-1">
                    {booking.links.map((l, i) => (
                      <li key={i}><a className="text-indigo-600 font-bold" target="_blank" rel="noreferrer" href={l.url || l}> {l.label || l.url || l}</a></li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Fallback: render raw booking object if no known fields were present */}
              {!booking.comparison && !booking.step_by_step && (!booking.links || booking.links.length === 0) && (
                <div>
                  <div className="text-sm font-bold">Raw booking data</div>
                  <pre className="bg-slate-50 p-3 rounded mt-2 text-xs whitespace-pre-wrap max-h-48 overflow-auto">{booking && booking._text ? booking._text : (typeof booking === 'string' ? booking : JSON.stringify(booking, null, 2))}</pre>
                </div>
              )}

              <div className="text-right mt-4">
                <button onClick={onClose} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingHelper;
