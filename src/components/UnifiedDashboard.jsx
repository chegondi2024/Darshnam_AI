import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
   Shield, Activity, Zap, Map as MapIcon,
   Terminal, Globe, ChevronRight, AlertTriangle,
   Clock, Sun, Cloud, X, Navigation, MapPin, Users, Lock, ThumbsUp, RefreshCcw
} from 'lucide-react';
import { fetchAllSectorsData, clearGlobalCache } from '../services/liveDataService';
import GisMap from './GisMap';

import SabarimalaIcon from '../assets/gods/ayyappa.png';
import VijayawadaIcon from '../assets/gods/durga.png';
import SrisailamIcon from '../assets/gods/mallikarjuna.png';
import SimhachalamIcon from '../assets/gods/narasimha.png';
import AnnavaramIcon from '../assets/gods/satyanarayana.png';
import TirupatiIcon from '../assets/gods/venkateswara.png';

const ReadinessGauge = ({ value, size = 60 }) => {
   const radius = (size / 2) - 4;
   const circumference = 2 * Math.PI * radius;
   const offset = circumference - (value / 100) * circumference;

   return (
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
         <svg className="transform -rotate-90" width={size} height={size}>
            <circle
               cx={size / 2}
               cy={size / 2}
               r={radius}
               stroke="currentColor"
               strokeWidth="4"
               fill="transparent"
               className="text-slate-100"
            />
            <circle
               cx={size / 2}
               cy={size / 2}
               r={radius}
               stroke="currentColor"
               strokeWidth="4"
               fill="transparent"
               strokeDasharray={circumference}
               style={{
                  strokeDashoffset: offset,
                  transition: 'stroke-dashoffset 2s ease-out'
               }}
               className={value > 80 ? "text-emerald-500" : value > 50 ? "text-yellow-500" : "text-red-500"}
            />
         </svg>
      </div>
   );
};

const UnifiedDashboard = ({ onDeploySector, onClose }) => {
   const [data, setData] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [selectedHub, setSelectedHub] = useState(null);
   const [isSyncing, setIsSyncing] = useState(false);

   const handleHubClick = useCallback((sectorId) => {
      setSelectedHub(sectorId);
   }, []);

   useEffect(() => {
      let mounted = true;
      const load = async (force = false) => {
         try {
            if (!force && typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
            if (force) setIsSyncing(true);
            setError(null);
            const res = await fetchAllSectorsData(force);
            if (!mounted) return;
            setData(res);
         } catch (err) {
            console.error('UnifiedDashboard load failed:', err);
            if (!mounted) return;
            setError(err?.message || String(err));
         } finally {
            if (mounted) {
               setLoading(false);
               setIsSyncing(false);
            }
         }
      };

      load();
   const interval = setInterval(() => load(false), 5 * 60 * 1000); // 5-minute background refresh (SSE handles real-time)
      return () => { mounted = false; clearInterval(interval); };
   }, []);

   const forceRefresh = async () => {
      setIsSyncing(true);
      try {
         await clearGlobalCache();
         const res = await fetchAllSectorsData(true);
         setData(res);
      } catch (e) {
         console.error('[FORCE-REFRESH] Failed:', e);
      } finally {
         setIsSyncing(false);
      }
   };

   useEffect(() => {
      if (typeof window === 'undefined') return;
      const baseUrl = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const sseUrl = `${baseUrl.replace(/\/$/, '')}/api/live-sse`;
      if (!window.EventSource) return;

      let es;
      try {
         es = new EventSource(sseUrl);
         es.addEventListener('message', (ev) => {
            try {
               const payload = JSON.parse(ev.data);
               setData(payload);
               setLoading(false);
            } catch (e) { }
         });
         es.addEventListener('error', () => {
            try { es.close(); } catch (e) { }
         });
      } catch (e) { }

      return () => { if (es) try { es.close(); } catch (e) { } };
   }, []);

   const sectors = [
      { id: 'tirupati', name: 'Tirupati AI', mantra: 'Om Namo Venkatesaya', color: 'border-yellow-500', text: 'text-slate-900', accent: 'text-yellow-600', bg: 'bg-white/80', icon: TirupatiIcon },
      { id: 'vijayawada', name: 'Vijayawada AI Hub', mantra: 'Om Namo Durgaye', color: 'border-emerald-500', text: 'text-slate-900', accent: 'text-emerald-600', bg: 'bg-white/80', icon: VijayawadaIcon },
      { id: 'srisailam', name: 'Srisailam AI', mantra: 'Om Namah Shivaya', color: 'border-orange-500', text: 'text-slate-900', accent: 'text-orange-600', bg: 'bg-white/80', icon: SrisailamIcon },
      { id: 'simhachalam', name: 'Simhachalam AI', mantra: 'Om Namo Narasimhaya', color: 'border-yellow-400', text: 'text-slate-900', accent: 'text-yellow-600', bg: 'bg-white/80', icon: SimhachalamIcon },
      { id: 'annavaram', name: 'Annavaram AI', mantra: 'Om Namo Satyanarayanaya', color: 'border-blue-500', text: 'text-slate-900', accent: 'text-blue-600', bg: 'bg-white/80', icon: AnnavaramIcon },
      { id: 'sabarimala', name: 'Sabarimala AI Hub', mantra: 'Swamiye Saranam Ayyappa', color: 'border-teal-500', text: 'text-slate-900', accent: 'text-teal-600', bg: 'bg-white/80', icon: SabarimalaIcon },
      { id: 'madurai_meenakshi', name: 'Madurai AI', mantra: 'Om Shakti', color: 'border-pink-500', text: 'text-slate-900', accent: 'text-pink-600', bg: 'bg-white/80', icon: VijayawadaIcon },
      { id: 'varanasi_kashi', name: 'Varanasi AI', mantra: 'Har Har Mahadev', color: 'border-indigo-500', text: 'text-slate-900', accent: 'text-indigo-600', bg: 'bg-white/80', icon: SrisailamIcon },
      { id: 'puri_jagannath', name: 'Puri AI', mantra: 'Jai Jagannath', color: 'border-amber-500', text: 'text-slate-900', accent: 'text-amber-600', bg: 'bg-white/80', icon: TirupatiIcon },
      { id: 'kedarnath', name: 'Kedarnath AI', mantra: 'Om Namah Shivaya', color: 'border-slate-300', text: 'text-slate-900', accent: 'text-slate-400', bg: 'bg-white/80', icon: SrisailamIcon },
      { id: 'badrinath', name: 'Badrinath AI', mantra: 'Om Namo Narayanaya', color: 'border-orange-400', text: 'text-slate-900', accent: 'text-orange-500', bg: 'bg-white/80', icon: TirupatiIcon },
      { id: 'somnath', name: 'Somnath AI', mantra: 'Jai Somnath', color: 'border-cyan-400', text: 'text-slate-900', accent: 'text-cyan-500', bg: 'bg-white/80', icon: SrisailamIcon }
   ];

   if (loading) {
      return (
         <div className="fixed inset-0 bg-slate-50 z-[5000] flex flex-col items-center justify-center p-8 overflow-hidden">
            <div className="absolute inset-0 opacity-20"><img src="/temple_bg.png" className="w-full h-full object-cover blur-3xl scale-110" alt="" /></div>
            <div className="relative">
               <div className="w-24 h-24 rounded-full border-4 border-yellow-500/20 animate-ping"></div>
               <div className="absolute inset-0 flex items-center justify-center"><Zap size={32} className="text-yellow-600 animate-pulse" /></div>
            </div>
            <div className="mt-8 text-[10px] font-black text-slate-800 uppercase tracking-[0.5em] animate-pulse">Syncing Status Grid...</div>
         </div>
      );
   }

   const formatUpdated = (ts) => {
      if (!ts) return 'Unknown';
      try {
         let d = new Date(ts);
         if (isNaN(d)) {
            const today = new Date().toDateString();
            d = new Date(`${today} ${ts}`);
         }
         if (isNaN(d)) return String(ts);
         return d.toLocaleString();
      } catch (e) { return String(ts); }
   };

   const formatWait = (sectorData, metrics) => {
      const m = metrics || sectorData?.darshan_metrics || {};
      let wait = m.free_waiting?.value ?? sectorData?.darshan?.free_sarva ?? sectorData?.darshan_metrics?.free_waiting?.value;
      if (wait === null || wait === undefined || wait === '--') {
         const cat = sectorData?.darshan?.categories && sectorData.darshan.categories[0];
         if (cat && (cat.value || cat.value === 0)) wait = cat.value;
      }
      if (wait === null || wait === undefined) return '--';
      return typeof wait === 'number' ? `${wait} HRS` : String(wait).toUpperCase().includes('H') ? String(wait) : `${String(wait)} HRS`;
   };

   const getWaitParts = (sectorData) => {
         const m = sectorData?.darshan_metrics || {};
         const free = (m.free_waiting && (m.free_waiting.value ?? m.free_waiting)) ?? sectorData?.darshan?.free_sarva ?? '--';
         const ticket = (m.ticket_waiting && (m.ticket_waiting.value ?? m.ticket_waiting)) ?? '--';
         return { free, ticket };
   };

   if (!data) return null;

   if (error) {
      return (
         <div className="fixed inset-0 bg-slate-50 z-[5000] flex flex-col items-center justify-center p-8">
            <div className="p-12 bg-white rounded-[3rem] shadow-2xl border border-slate-100 flex flex-col items-center max-w-lg text-center">
               <div className="w-20 h-20 rounded-[2rem] bg-red-50 flex items-center justify-center text-red-500 mb-6">
                  <AlertTriangle size={40} />
               </div>
               <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">Connection Disrupted</h2>
               <p className="text-slate-500 font-bold text-sm mb-8">Connection to the temple servers was lost. Please verify backend status.</p>
               
               <div className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-mono text-[10px] text-slate-400 mb-8 break-all">
                  ERROR_CODE: {String(error).toUpperCase().replace(/ /g, '_')}
               </div>

               <button 
                  onClick={() => window.location.reload()} 
                  className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-colors uppercase tracking-widest text-[11px]"
               >
                  Re-initialize Grid
               </button>
            </div>
         </div>
      );
   }

   return (
      <div className="fixed inset-0 bg-aurora-light z-[5000] flex flex-col overflow-hidden text-slate-900 font-sans selection:bg-yellow-500/10">
         <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 living-grid-light opacity-30"></div>
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-yellow-500/5 via-transparent to-indigo-500/5 blur-3xl opacity-40"></div>
         </div>

         <div className="h-20 sacred-glass-light flex items-center justify-between px-10 shrink-0 relative z-[7000] border-b border-slate-200">
            <div className="flex items-center gap-8">
               <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900 flex items-center gap-2">
                  <span>Darshan Ai</span>
                  <span className="italic text-yellow-600 font-serif lowercase opacity-80">Dashboard</span>
               </h1>
               <div className="h-12 w-[1px] bg-slate-200 hidden md:block"></div>
               <div className="hidden md:flex items-center gap-6">
                  <div className="flex items-center gap-2">
                     <Activity size={12} className={isSyncing ? "text-yellow-500 animate-spin" : "text-emerald-500 animate-pulse"} />
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest uppercase">
                        {isSyncing ? 'Syncing Status Grid...' : 'Global Telemetry: ACTIVE'}
                     </span>
                  </div>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <button 
                  onClick={forceRefresh}
                  disabled={isSyncing}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all text-[11px] font-black uppercase tracking-widest ${isSyncing ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 shadow-sm active:scale-95'}`}
               >
                  <RefreshCcw size={14} className={isSyncing ? "animate-spin" : ""} />
                  {isSyncing ? 'Syncing...' : 'Force Refresh'}
               </button>
               <button onClick={onClose} className="px-8 py-3 rounded-full bg-yellow-600 text-white hover:bg-yellow-500 transition-all text-[11px] font-black uppercase tracking-[0.2em] shadow-xl border border-yellow-500/30">Exit Mission Grid</button>
            </div>
         </div>

         <AnimatePresence>
            {data.global_directive && (
               <motion.div
                  initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                  className="px-10 py-4 bg-white/80 backdrop-blur-3xl border-b border-yellow-600/30 flex items-center justify-between group cursor-pointer hover:border-yellow-600 transition-all shadow-sm relative overflow-hidden"
                  onClick={() => data.global_directive.target && onDeploySector(data.global_directive.target)}
               >
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 via-transparent to-transparent opacity-50" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-600 animate-pulse" />
                  <div className="flex items-center gap-6 relative z-10">
                     <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-yellow-500/5 border border-yellow-500/10 text-yellow-600 group-hover:scale-110 transition-transform"><Zap size={20} className="animate-pulse" /></div>
                     <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-0.5">
                           <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${data.global_directive.type === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-slate-950'}`}>{data.global_directive.type} MANDATE</span>
                           <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">System Direction Link</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 tracking-tight uppercase group-hover:text-yellow-700 transition-colors">{data.global_directive.text}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4 relative z-10"><ChevronRight size={20} className="text-slate-400 group-hover:text-white" /></div>
               </motion.div>
            )}
         </AnimatePresence>

         <div className="flex-1 flex flex-col lg:flex-row gap-0 min-h-0 overflow-hidden relative z-10">
            <div className="w-full lg:w-[450px] flex flex-col gap-4 overflow-y-auto sacred-scrollbar pb-10 px-2 h-full">
               {sectors.map(s => {
                  const sectorData = data.sectors?.[s.id];
                  if (!sectorData) return null;
                  const metrics = sectorData.darshan_metrics || {};
                  const lockers = sectorData.locker_metrics || { percent: 0 };

                  return (
                     <motion.div
                        key={s.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} whileHover={{ scale: 1.02, y: -4 }}
                        className={`p-6 border-b border-r bg-white/80 backdrop-blur-3xl border-slate-200 shadow-sm relative overflow-hidden group transition-all flex flex-col gap-3 min-h-[240px]`}
                     >
                        <div className={`absolute -inset-1 bg-gradient-to-br transition-opacity opacity-0 group-hover:opacity-10 pointer-events-none ${s.id === 'tirupati' ? 'from-yellow-500 to-orange-500' :
                           s.id === 'vijayawada' ? 'from-emerald-500 to-teal-500' :
                              s.id === 'srisailam' ? 'from-indigo-500 to-blue-500' :
                                 s.id === 'sabarimala' ? 'from-orange-500 to-red-500' :
                                    s.id === 'simhachalam' ? 'from-yellow-400 to-amber-500' : 'from-blue-500 to-cyan-500'
                           }`} />

                        <div className="flex items-start justify-between relative z-10">
                           <div className="flex items-center gap-4">
                              <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 p-1 shadow-sm"><img src={s.icon} className="w-full h-full object-contain" alt="" /></div>
                              <div>
                                 <div className="flex items-center gap-2 mb-1">
                                    <div className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">{s.mantra}</div>
                                    <div className="px-2 py-0.5 rounded-full text-[6px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse">LIVE SYNC</div>
                                 </div>
                                 <h3 className={`text-xl font-black uppercase tracking-tighter text-slate-900`}>{s.name}</h3>
                                 <div className="text-[9px] text-slate-400 mt-1 uppercase font-black tracking-widest leading-none">Mission Pulse: {formatUpdated(sectorData.timestamp || data.timestamp).split(',')[1]?.trim?.() || 'SYNCED'}</div>
                              </div>
                           </div>
                           <div className="relative"><ReadinessGauge value={sectorData.grid_health || 0} size={52} /><div className="absolute inset-0 flex items-center justify-center pointer-events-none font-black text-[10px] text-slate-900">{sectorData.grid_health}%</div></div>
                        </div>

                        <div className="flex flex-col gap-2 relative z-10 mt-2">
                           {sectorData.darshan?.categories ? (
                              <div className="grid grid-cols-2 gap-2">
                                 {sectorData.darshan.categories.map((cat, ci) => (
                                    <div key={ci} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-0.5 group/item hover:border-yellow-600/30 transition-all shadow-sm">
                                       <div className="flex items-center gap-2"><Clock size={10} className="text-yellow-600" /><span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em]">{cat.label}</span></div>
                                       <div className="text-sm font-black text-slate-900 tracking-tighter uppercase leading-none mt-1">{cat.value} HRS</div>
                                    </div>
                                 ))}
                              </div>
                           ) : (
                              <div className="p-3 bg-white/5 rounded-2xl border border-white/5"><div className="text-[7px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Sarva Wait</div><div className="text-sm font-black text-white tracking-tighter uppercase">{formatWait(sectorData, metrics)}</div></div>
                           )}
                           <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                 {sectorData.weather?.condition === 'CLEAR' ? <Sun size={12} className="text-yellow-600" /> : <Cloud size={12} className="text-slate-400" />}
                                 <div className="flex flex-col"><span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">{sectorData.weather?.condition || 'Analyzing Grid'}</span><span className="text-[9px] font-black text-slate-800 uppercase">{sectorData.weather?.comfort || 'SYNCHRONIZING'}</span></div>
                              </div>
                              <div className="text-lg font-black text-slate-900 tracking-tighter">{sectorData.weather?.temp || '--'}°C</div>
                           </div>
                           <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between"><div className="flex items-center gap-2"><Shield size={12} className="text-emerald-600" /><span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Locker Status</span></div><div className="text-[10px] font-black text-slate-800 uppercase">{lockers.percent || 0}% SECURE</div></div>

                        </div>

                        <div className="mt-4 flex items-center justify-between">
                           <div className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{s.id === 'tirupati' ? `SSD Quota: ${metrics.ssd_tokens || '12.4K'}` : 'Grid Optimized'}</div>
                           <button onClick={() => onDeploySector(s.id)} className="px-4 py-2 rounded-xl bg-yellow-600/20 text-yellow-500 border border-yellow-500/30 hover:bg-yellow-600 hover:text-white transition-all text-[8px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg"><Zap size={10} className="animate-pulse" /> Deploy Hub</button>
                        </div>
                     </motion.div>
                  );
               })}
            </div>
            <div className="flex-1 sacred-glass-light border-l border-slate-200 relative overflow-hidden flex flex-col p-0 z-10">
               <div className="absolute inset-0 pointer-events-none opacity-20"><div className="h-full w-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #b8860b 0.5px, transparent 0)', backgroundSize: '40px 40px' }}></div></div>
               <div className="relative z-[1000] mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm"><Globe size={20} className="text-yellow-600 animate-spin-slow" /></div>
                  </div>
                  <div className="px-5 py-2 rounded-full bg-white/50 backdrop-blur-md border border-slate-200 shadow-sm flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.1em]">Server Connection Secure</span></div>
               </div>
               <div className="flex-1 relative bg-white/30 backdrop-blur-sm overflow-hidden">
                  <GisMap
                     mapView={{ center: [20.0, 80.0], zoom: 4.40 }} sector="all"
                     crowdData={Object.entries(data.sectors || {}).map(([id, s]) => {
                        const health = s.grid_health || s.health || 100;
                        return {
                           id,
                           status: health > 80 ? 'NORMAL' : 'HEAVY',
                           info: `${health}% Stability`
                        };
                     })}
                     darshanData={Object.fromEntries(Object.entries(data.sectors || {}).map(([id, s]) => [id, s.darshan]))}
                     transitFleet={Object.values(data.sectors || {}).flatMap(s => s.transitFleet || [])}
                     showCrowdMarkers={true} showGoogleTraffic={false}
                     onAskMapContext={(payload) => {
                        const match = payload.match(/\[ASK_MAP.*?\]\s*(.*)/s);
                        const sectorKey = sectors.find(s => match?.[1]?.toLowerCase().includes(s.id))?.id;
                        if (sectorKey) setSelectedHub(sectorKey);
                     }}
                     onHubSelect={(id) => setSelectedHub(id)}
                  />

                  {/* HANDS-ON HUB PANEL */}
                  <AnimatePresence>
                     {selectedHub && (() => {
                        const s = sectors.find(sc => sc.id === selectedHub);
                        const sd = data.sectors?.[selectedHub];
                        if (!s || !sd) return null;
                        const health = sd.grid_health || 0;
                        const wait = sd.darshan?.categories?.[0]?.value ?? sd.darshan_metrics?.free_waiting?.value ?? '--';
                        const locker = sd.locker_metrics?.percent ?? 0;
                        return (
                           <motion.div
                              key={selectedHub}
                              initial={{ x: 360, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              exit={{ x: 360, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                              className="absolute top-4 right-4 bottom-4 w-80 z-[25000] flex flex-col"
                           >
                              <div className="flex-1 rounded-3xl bg-white/95 backdrop-blur-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
                                 {/* Header */}
                                 <div className={`p-5 flex items-center justify-between border-b-4 ${s.color}`}>
                                    <div className="flex items-center gap-3">
                                       <img src={s.icon} alt="" className="w-11 h-11 rounded-2xl border border-slate-200 bg-white p-1 object-contain shadow" />
                                       <div>
                                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{s.mantra}</div>
                                          <div className="text-base font-black text-slate-900 uppercase tracking-tighter leading-tight">{s.name}</div>
                                       </div>
                                    </div>
                                    <button onClick={() => setSelectedHub(null)} className="w-9 h-9 rounded-full bg-slate-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-slate-400 transition-all">
                                       <X size={16} />
                                    </button>
                                 </div>

                                 <div className="flex-1 overflow-y-auto sacred-scrollbar">
                                    {/* Stats Grid */}
                                    <div className="p-4 grid grid-cols-2 gap-3">
                                       <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col gap-1">
                                          <div className="flex items-center gap-1.5"><Activity size={10} className="text-emerald-500" /><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Grid Health</span></div>
                                          <div className={`text-xl font-black tracking-tighter ${health > 80 ? 'text-emerald-600' : health > 50 ? 'text-yellow-600' : 'text-red-600'}`}>{health}%</div>
                                       </div>
                                       <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col gap-1">
                                             <div className="flex items-center gap-1.5"><Clock size={10} className="text-yellow-600" /><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Wait Time</span></div>
                                             {(() => {
                                                const parts = getWaitParts(sd);
                                                return (
                                                   <div className="text-sm font-black text-slate-900 tracking-tighter">
                                                      <div className="text-xs text-slate-500 font-bold">Free Sarva Darshan: <span className="font-mono text-slate-800">{parts.free === '--' ? '--' : `${parts.free}H`}</span></div>
                                                      <div className="text-xs text-amber-600 font-black">Special Entry: <span className="font-mono text-amber-600">{parts.ticket === '--' ? '--' : `${parts.ticket}H`}</span></div>
                                                   </div>
                                                );
                                             })()}
                                       </div>
                                       <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col gap-1">
                                          <div className="flex items-center gap-1.5"><Sun size={10} className="text-orange-500" /><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Weather</span></div>
                                          <div className="text-sm font-black text-slate-900">{sd.weather?.temp ?? '--'}°C</div>
                                          <div className="text-[8px] text-slate-500 font-bold uppercase">{sd.weather?.condition ?? 'N/A'}</div>
                                       </div>
                                       <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col gap-1">
                                          <div className="flex items-center gap-1.5"><Lock size={10} className="text-indigo-500" /><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Lockers</span></div>
                                          <div className="text-xl font-black text-slate-900 tracking-tighter">{locker}%</div>
                                       <div className="text-[8px] text-slate-500 font-bold uppercase">Full</div>
                                       </div>
                                    </div>

                                    {/* Darshan Categories */}
                                    {sd.darshan?.categories && (
                                       <div className="px-4 pb-2">
                                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Darshan Timings</div>
                                          <div className="flex flex-col gap-1.5">
                                             {sd.darshan.categories.map((cat, i) => (
                                                <div key={i} className="flex items-center justify-between px-3 py-2 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                                                   <span className="text-[9px] font-black text-slate-600 uppercase tracking-wider">{cat.label}</span>
                                                   <span className="text-[10px] font-black text-yellow-700">{cat.value} HRS</span>
                                                </div>
                                             ))}
                                          </div>
                                       </div>
                                    )}
                                 </div>

                                 {/* Action Buttons */}
                                 <div className="p-4 mt-auto flex flex-col gap-2">
                                    <button
                                       onClick={() => { onDeploySector(selectedHub); setSelectedHub(null); }}
                                       className="w-full py-3 rounded-2xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-lg hover:from-yellow-400 hover:to-yellow-500 transition-all active:scale-95"
                                    >
                                       <Zap size={14} className="animate-pulse" /> Deploy Hub
                                    </button>
                                    <button
                                       onClick={() => setSelectedHub(null)}
                                       className="w-full py-2.5 rounded-2xl border border-slate-200 bg-white text-slate-600 font-black uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                                    >
                                       <MapPin size={12} /> Close Panel
                                    </button>
                                 </div>
                              </div>
                           </motion.div>
                        );
                     })()}
                  </AnimatePresence>
               </div>
            </div>
         </div>

         <div className="h-10 bg-white text-slate-900 flex items-center overflow-hidden border-t border-slate-200 shrink-0 relative z-[9000]">
            <div className="animate-marquee whitespace-nowrap text-[8px] font-black uppercase tracking-[0.2em] flex gap-12 items-center px-10">
               <span className="flex items-center gap-2 text-yellow-500"><Shield size={10} /> OVERSEER SYNC: 12 SACRED HUBS ONLINE</span>
               {data && Object.keys(data.sectors || {}).map(sid => {
                  const s = data.sectors[sid] || {};
                  const parts = getWaitParts(s);
                  return (
                     <span key={sid} className="flex items-center gap-2">{sid.toUpperCase()}: {s.grid_health || '0'}% OPTIMAL • Free: {parts.free === '--' ? '--' : `${parts.free}H`} / Special: {parts.ticket === '--' ? '--' : `${parts.ticket}H`}</span>
                  );
               })}
               <span className="text-slate-500">• MISSION SECURE • {new Date().toLocaleTimeString()} •</span>
            </div>
         </div>
      </div>
   );
};

export default UnifiedDashboard;
