import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Navigation, Clock, Info, X, Compass, Star, ChevronRight, Loader2 } from 'lucide-react';
import { fetchNearbyTemples } from '../services/templeDiscoveryService';

const PAGE_SIZE = 6;

const toRadians = (deg) => (Number(deg) * Math.PI) / 180;

const getDistanceKm = (fromCoords, toCoords) => {
  if (!Array.isArray(fromCoords) || !Array.isArray(toCoords) || fromCoords.length !== 2 || toCoords.length !== 2) {
    return Number.POSITIVE_INFINITY;
  }

  const [lat1, lon1] = fromCoords;
  const [lat2, lon2] = toCoords;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

const TempleDiscovery = ({ sector = 'tirupati', isOpen, onClose, onGetRoute, onShowDetails }) => {
  const [search, setSearch] = useState('');
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mood, setMood] = useState(null);
  const [purpose, setPurpose] = useState(null);
  const [page, setPage] = useState(1);
  const [sortMode, setSortMode] = useState('relevance');
  const [userCoords, setUserCoords] = useState(null);
  const sentinelRef = useRef(null);
  const isAllIndiaSearch = search.trim().length > 0;

  useEffect(() => {
    if (!isOpen) return;

    const debounceMs = search.trim().length > 0 ? 250 : 0;
    const timer = setTimeout(() => {
      loadTemples();
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [isOpen, sector, mood, purpose, search]);

  const loadTemples = async () => {
    setLoading(true);
    const data = await fetchNearbyTemples(sector, { mood, purpose, query: search });
    setTemples(data);
    setLoading(false);
  };

  useEffect(() => {
    if (!isOpen || !navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {
        setUserCoords(null);
      },
      {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 300000
      }
    );
  }, [isOpen]);

  useEffect(() => {
    setPage(1);
  }, [search, mood, purpose, sector, isOpen, sortMode]);

  const sortedTemples = useMemo(() => {
    const data = [...temples];
    if (sortMode === 'nearest' && userCoords) {
      return data.sort((a, b) => getDistanceKm(userCoords, a.coords) - getDistanceKm(userCoords, b.coords));
    }

    if (sortMode === 'rating') {
      return data.sort((a, b) => {
        const aRating = Number(a.rating);
        const bRating = Number(b.rating);
        const aValid = Number.isFinite(aRating);
        const bValid = Number.isFinite(bRating);
        if (aValid && bValid) return bRating - aRating;
        if (aValid) return -1;
        if (bValid) return 1;
        return 0;
      });
    }

    return data;
  }, [temples, sortMode, userCoords]);

  const visibleTemples = useMemo(() => sortedTemples.slice(0, page * PAGE_SIZE), [sortedTemples, page]);
  const hasMore = visibleTemples.length < sortedTemples.length;

  useEffect(() => {
    if (!isOpen || loading || !hasMore || !sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      {
        root: null,
        rootMargin: '200px 0px',
        threshold: 0.01
      }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [isOpen, loading, hasMore, visibleTemples.length]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[7000] bg-white/80 backdrop-blur-3xl flex items-center justify-center p-8" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl h-[85vh] bg-white rounded-[3.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-200 flex flex-col"
      >
        {/* HEADER */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-8 flex items-center justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] invert" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-[1.5rem] flex items-center justify-center border border-white/30 shadow-2xl">
              <Compass size={32} className="text-white" />
            </div>
            <div>
              <div className="text-[11px] font-black text-white/60 uppercase tracking-[0.5em] mb-1">Local Power Engine v1.0</div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none font-outfit">Temple Discovery</h2>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center hover:bg-white/30 transition-all active:scale-90 text-white relative z-10 border border-white/10 shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-10 space-y-8 overflow-y-auto sacred-scrollbar">
          {/* SEARCH BAR */}
          <div className="space-y-6">
            <div className="relative">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400"><Search size={20} /></div>
              <input
                type="text"
                placeholder="Search by deity, ritual, or location..."
                className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] py-5 pl-16 pr-8 text-slate-900 font-bold placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-all font-outfit shadow-inner"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {userCoords ? 'Location ready for nearest sort' : 'Enable location for nearest sorting'}
              </div>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value)}
                className="px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="nearest" disabled={!userCoords}>Sort: Nearest</option>
                <option value="rating">Sort: Rating</option>
              </select>
            </div>

            <div className="flex flex-col gap-4">
               <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] shrink-0">Mood:</span>
                  {['Divine', 'Peaceful', 'Intense', 'Joyful', 'Mystical', 'Contemplative'].map(m => (
                     <button
                        key={m}
                        onClick={() => setMood(mood === m ? null : m)}
                        className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border shrink-0 ${mood === m ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/20' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-400 shadow-sm'}`}
                     >
                        {m}
                     </button>
                  ))}
               </div>
               <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] shrink-0">Purpose:</span>
                  {['Darshan', 'Gratitude', 'Remedy', 'Purification', 'Family', 'Solitude'].map(p => (
                     <button
                        key={p}
                        onClick={() => setPurpose(purpose === p ? null : p)}
                        className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border shrink-0 ${purpose === p ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-500/20' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400 shadow-sm'}`}
                     >
                        {p}
                     </button>
                  ))}
               </div>
            </div>
          </div>

          {/* RADIUS INFO */}
          <div className="flex items-center justify-between p-6 bg-indigo-50 border border-indigo-100 rounded-3xl shadow-sm">
             <div className="flex items-center gap-4">
                <Navigation size={20} className="text-indigo-600 animate-pulse" />
               <span className="text-xs font-black text-slate-900 uppercase tracking-widest">Scanning {isAllIndiaSearch ? 'All India' : sector.toUpperCase()} Shards</span>
             </div>
             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{sortedTemples.length} Sites Identified</span>
          </div>

          {/* LIST */}
          <div className="space-y-4 pb-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 size={32} className="text-indigo-600 animate-spin" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Establishing Local Uplink...</span>
              </div>
            ) : temples.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-xs font-black uppercase tracking-widest">No temples found. Try another temple or city name.</div>
            ) : (
              <AnimatePresence>
              {visibleTemples.map((temple, idx) => (
                <motion.div
                  key={temple.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-slate-50/50 border border-slate-100 p-8 rounded-[3rem] hover:bg-white transition-all flex flex-col gap-6 group shadow-sm hover:shadow-xl hover:border-indigo-500/30"
                >
                  <div className="flex justify-between items-start">
                    <div>
                        <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter font-outfit mb-2 group-hover:text-indigo-600 transition-colors">{temple.name}</h4>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 text-slate-500">
                              <MapPin size={14} className="text-indigo-600" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{temple.city ? `${temple.city}${temple.state ? `, ${temple.state}` : ''}` : temple.distance}</span>
                          </div>
                          {userCoords && Array.isArray(temple.coords) && temple.coords.length === 2 && (
                            <div className="flex items-center gap-2 text-slate-500">
                              <Navigation size={14} className="text-indigo-500" />
                              <span className="text-[10px] font-black uppercase tracking-widest">{getDistanceKm(userCoords, temple.coords).toFixed(1)} KM</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-slate-500">
                              <Clock size={14} className="text-amber-500" />
                              <span className="text-[10px] font-black uppercase tracking-widest">{temple.timing}</span>
                          </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm group-hover:bg-amber-50 transition-colors">
                        <Star size={12} className="text-amber-500 fill-amber-500" />
                        <span className="text-[10px] font-black text-slate-900 group-hover:text-amber-600">{temple.rating ?? '-'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(temple.tags || []).map(tag => (
                        <span key={tag} className="px-4 py-1 bg-white rounded-full text-[8px] font-black text-slate-500 uppercase tracking-widest border border-slate-100 group-hover:border-indigo-500/20 group-hover:text-indigo-600 transition-colors shadow-sm">{tag}</span>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-slate-100 mt-auto">
                    <button 
                        onClick={() => onGetRoute && onGetRoute(temple)}
                        className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95"
                    >
                        <Navigation size={14} /> Get Route
                    </button>
                    <button 
                        onClick={() => onShowDetails && onShowDetails(temple)}
                        className="flex-1 py-3 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-slate-50 transition-all flex items-center justify-center gap-2 border border-slate-200 active:scale-95 group/btn shadow-sm"
                    >
                        <Info size={14} /> Details <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
            )}

            {!loading && hasMore && (
              <div ref={sentinelRef} className="py-6 flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                Loading more temples...
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TempleDiscovery;
