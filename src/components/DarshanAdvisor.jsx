import React, { useEffect, useState } from 'react';
import { X, Activity, Clock } from 'lucide-react';
import { fetchTempleKnowledgeCached } from '../services/liveDataService';

const DarshanAdvisor = ({ open, onClose, sectorId }) => {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [debugResp, setDebugResp] = useState(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const envBase = import.meta.env.VITE_API_URL;
        const candidates = [];
        // Prefer direct backend host first to avoid proxy/service-worker routing issues
        candidates.push(import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '');
        // Then allow relative proxy and other common hosts
        candidates.push('');
        if (envBase) candidates.push(envBase.replace(/\/$/, ''));
        candidates.push('http://127.0.0.1:5001', 'http://localhost:5001');

        const makeUrl = (b) => (b === '' ? `/api/ai/darshan-advice?sector=${encodeURIComponent(sectorId || 'tirupati')}&_ts=${Date.now()}` : `${b.replace(/\/$/, '')}/api/ai/darshan-advice?sector=${encodeURIComponent(sectorId || 'tirupati')}&_ts=${Date.now()}`);

        let res = null;
        let base = candidates[0];
        // Try candidates in order until one returns
        for (const c of candidates) {
          try {
            const u = makeUrl(c);
            res = await fetch(u);
            base = c;
            break;
          } catch (e) {
            res = null;
          }
        }
        if (!res) throw new Error('No API host reachable from candidates: ' + candidates.join(', '));
        const url = makeUrl(base);
        const ct = res.headers.get && res.headers.get('content-type');
        if (!ct || !ct.includes('application/json')) {
          const txt = await res.text();
          console.debug('[DarshanAdvisor] non-json response', { attemptedUrl: url, status: res.status, contentType: ct, preview: txt.slice(0,200) });

          // Try alternate hosts explicitly if we received HTML (likely Vite serving index.html)
          const altCandidates = candidates.concat(['http://127.0.0.1:5000', 'http://localhost:5179']);
          for (const altBase of altCandidates) {
            try {
              const altUrl = makeUrl(altBase);
              if (altUrl === url) continue;
              const r2 = await fetch(altUrl);
              const ct2 = r2.headers.get && r2.headers.get('content-type');
              if (ct2 && ct2.includes('application/json')) {
                const j2 = await r2.json();
                setDebugResp({ url: altUrl, status: r2.status, body: j2 });
                if (!cancelled && j2 && j2.advice) setAdvice(j2.advice);
                return;
              }
            } catch (e) {
              // ignore and try next
            }
          }

          setDebugResp({ url, status: res.status, rawText: txt.slice(0,2000) });
          if (!cancelled) setAdvice(null);
          return;
        }
        const j = await res.json();
        console.debug('[DarshanAdvisor] /api/ai/darshan-advice response:', j);
        setDebugResp({ url, status: res.status, body: j });
        if (cancelled) return;
        if (j && j.advice) {
          setAdvice(j.advice);
        } else if (j && j.booking) {
          // sometimes booking-helper returns useful guidance
          setAdvice({ summary: `Booking helper found for ${sectorId || 'this sector'}.`, booking_steps: j.booking.step_by_step || j.booking });
        } else {
          // fallback to temple knowledge for a usable summary
          try {
            const k = await fetchTempleKnowledgeCached(sectorId || 'tirupati');
            const types = k?.darshan_details?.darshan_types || k?.darshan_types || [];
            const typeSummary = types.map(t => `${t.type}${t.wait ? ` (${t.wait})` : ''}${t.cost ? ` - ${t.cost}` : ''}`).join('; ');
            setAdvice({ summary: `Temple guidance: ${k?.name || sectorId || ''}. ${typeSummary || 'No darshan types listed.'}`, darshan_types: types, pro_tip: k?.insider_tips?.[0] || k?.mission_strategy?.best_time_slots });
            } catch (e) {
              console.warn('[DarshanAdvisor] knowledge fallback failed', e);
              setAdvice(null);
              setDebugResp(prev => ({ ...prev, fallbackError: String(e) }));
            }
        }
      } catch (e) {
        console.error('[DarshanAdvisor] fetch failed', e);
        if (!cancelled) setAdvice(null);
        setDebugResp({ error: String(e) });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, sectorId]);

  if (!open) return null;
  const getSummaryText = (advice) => {
    if (!advice) return '';
    if (typeof advice === 'string') return advice;
    if (advice.summary) return advice.summary;
    try { return JSON.stringify(advice, null, 2); } catch (e) { return String(advice); }
  };
  return (
    <div className="fixed inset-0 z-[9020] bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="max-w-xl w-full bg-white rounded-2xl p-6 shadow-xl" onClick={e=>e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-black flex items-center gap-2"><Activity size={18} /> Darshan Advisor</h3>
          <button onClick={onClose} className="p-2 rounded-md text-slate-500 hover:text-slate-900"><X size={18} /></button>
        </div>
        <div className="mt-4 text-sm text-slate-700">
          {loading && <div>Analyzing live telemetry and temple guidance…</div>}
          {!loading && !advice && (
            <div>
              <div>No advice available right now.</div>
              <div className="mt-2 text-xs text-slate-400">Try clicking Retry or check network console for `/api/ai/darshan-advice`.</div>
              <div className="mt-3">
                <button onClick={() => { setLoading(true); setAdvice(null); setDebugResp(null); /* trigger re-render by toggling open briefly */ }} className="px-3 py-1 rounded bg-indigo-600 text-white">Retry</button>
              </div>
              {debugResp && (
                <pre className="mt-3 text-[11px] bg-slate-50 border p-2 rounded text-slate-700 max-h-40 overflow-auto">{JSON.stringify(debugResp, null, 2)}</pre>
              )}
            </div>
          )}
          {!loading && advice && (
            <div className="space-y-3">
              <div className="text-sm font-bold">Summary</div>
              <div className="bg-slate-50 p-3 rounded whitespace-pre-wrap">{getSummaryText(advice)}</div>

              {advice.darshan_types && advice.darshan_types.length > 0 && (
                <div>
                  <div className="text-sm font-bold">Darshan Types</div>
                  <div className="space-y-1 mt-2">
                    {advice.darshan_types.map((d, i) => (
                      <div key={i} className="flex items-center justify-between bg-white border p-2 rounded">
                        <div className="font-bold text-slate-700">{d.type}</div>
                        <div className="text-slate-900 font-mono">{d.wait} • {d.cost}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {advice.booking_steps && (
                <div>
                  <div className="text-sm font-bold">Booking Steps</div>
                  <div className="bg-slate-50 p-3 rounded mt-2">{advice.booking_steps}</div>
                </div>
              )}

              {advice.pro_tip && (
                <div className="text-sm font-bold">Pro Tip</div>
              )}
              {advice.pro_tip && <div className="bg-amber-50 p-3 rounded text-amber-700 font-bold">{advice.pro_tip}</div>}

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

export default DarshanAdvisor;
