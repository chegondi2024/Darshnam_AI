import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { fetchTempleKnowledgeCached } from '../services/liveDataService';

const WaitInfoModal = ({ open, onClose, sectorId }) => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const fetchInfo = async () => {
      setLoading(true);
      try {
        const data = await fetchTempleKnowledgeCached(sectorId);
        if (controller.signal.aborted) return;
        setInfo(data);
      } catch (e) {
        console.warn('WaitInfoModal fetch failed', e.message || e);
        setInfo(null);
      } finally {
        setLoading(false);
      }
    };
    fetchInfo();
    return () => controller.abort();
  }, [open, sectorId]);

  if (!open) return null;

  const displayContent = () => {
    if (loading) return <p className="text-sm text-slate-600">Loading guidance…</p>;
    if (!info || Array.isArray(info)) return (
      <div className="text-sm text-slate-700 space-y-3">
        <p><strong>Free Sarva Darshan:</strong> The general, no-cost queue. Displayed time is an estimate of how long a pilgrim will wait in hours.</p>
        <p><strong>Special Entry (paid):</strong> Shorter queues for paid tickets (typically shown as "Special Entry"). The UI shows separate estimates for the free and paid queues so you can compare.</p>
      </div>
    );

    // If sector-specific info exists, show a concise summary
    // Sector-specific info
    const darshanTypes = info?.darshan_details?.darshan_types;
    const comparison = info?.booking_chaos_fix?.comparison || info?.comparison;
    const ticketInfo = info?.ticket_intelligence || info?.booking_chaos_fix?.comparison;

    return (
      <div className="text-sm text-slate-700 space-y-3">
        {comparison && <p><strong>Comparison:</strong> {comparison}</p>}
        {info.entry_point && <p><strong>Entry:</strong> {info.entry_point}</p>}
        {info.prasadam_details && <p><strong>Prasadam:</strong> {info.prasadam_details}</p>}

        {darshanTypes && (
          <div>
            <div className="text-[13px] font-black mb-2">Darshan types & typical waits</div>
            <div className="space-y-1">
              {darshanTypes.map((d, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50 p-2 rounded">
                  <div className="text-sm font-bold text-slate-700">{d.type}</div>
                  <div className="text-sm font-mono text-slate-900">{d.wait} • {d.cost}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {ticketInfo && typeof ticketInfo === 'string' && (
          <p><strong>Tickets:</strong> {ticketInfo}</p>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[9000] bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="max-w-xl w-full bg-white rounded-2xl p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-black">What these wait times mean</h3>
          <button onClick={onClose} className="p-2 rounded-md text-slate-500 hover:text-slate-900">
            <X size={18} />
          </button>
        </div>
        <div className="mt-4">
          {displayContent()}
        </div>
        <div className="mt-6 text-right">
          <button onClick={onClose} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold">Got it</button>
        </div>
      </div>
    </div>
  );
};

export default WaitInfoModal;
