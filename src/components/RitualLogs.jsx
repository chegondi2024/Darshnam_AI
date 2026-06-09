import React, { useState, useEffect } from 'react';
import { ScrollText, Clock, CheckCircle, PlayCircle, Loader2, Shield, Sun, X, Activity, History, ChevronRight } from 'lucide-react';
import { fetchRealTimeStatus } from '../services/liveDataService';
import { motion, AnimatePresence } from 'framer-motion';

const MissionLogItem = ({ time, ritual, status, duration, index }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}
    className="flex items-center gap-6 p-6 bg-slate-50/50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-indigo-500/30 transition-all group relative overflow-hidden shadow-sm"
  >
    <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
    
    <div className="flex flex-col items-center shrink-0">
       <div className="text-[11px] font-black text-slate-400 font-mono tracking-tighter leading-none">{time}</div>
       <div className="h-10 w-px bg-slate-200 my-2 group-hover:bg-indigo-500/30 transition-colors"></div>
    </div>
    
    <div className="flex-1 min-w-0">
       <div className="flex justify-between items-start mb-2">
          <h4 className="text-base font-black text-slate-900 uppercase tracking-tighter truncate font-outfit leading-none">{ritual}</h4>
          <span className={`text-[9px] font-black px-3 py-1 rounded-full border tracking-[0.2em] uppercase leading-none transition-all ${
             status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
             status === 'ACTIVE' ? 'bg-amber-50 border-amber-100 text-amber-600 animate-pulse shadow-sm' :
             'bg-slate-100 border-slate-200 text-slate-400'
          }`}>
             {status}
          </span>
       </div>
       <div className="flex items-center gap-4 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
          <div className="flex items-center gap-2">
             <Clock size={12} className="text-slate-400" />
             <span className="font-mono">{duration || 'Processing'}</span>
          </div>
          <div className="flex items-center gap-2 text-indigo-500/60">
             <Shield size={12} />
             Live Telemetry
          </div>
       </div>
    </div>
    
    <div className="shrink-0">
       {status === 'ACTIVE' ? (
          <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center border border-amber-100">
             <Activity size={18} className="text-amber-600 animate-pulse" />
          </div>
       ) : (
          <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 group-hover:border-indigo-500/20 transition-all">
             <CheckCircle size={18} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
       )}
    </div>
  </motion.div>
);

const RitualLogs = ({ isOpen, onClose, sector = 'tirupati' }) => {
  const [logs, setLogs] = useState([]);
  const MANTRAS = {
    tirupati: 'Om Namo Venkatesaya',
    vijayawada: 'Om Namo Durgaye',
    srisailam: 'Om Namah Shivaya',
    simhachalam: 'Om Namo Narasimhaya',
    annavaram: 'Om Namo Satyanarayanaya',
    sabarimala: 'Swamiye Saranam Ayyappa'
  };

  useEffect(() => {
    if (isOpen) {
       const updateLogs = async () => {
          const data = await fetchRealTimeStatus(sector);
          setLogs(data.rituals?.map(r => ({
             time: r.start,
             ritual: r.name,
             status: r.status,
             duration: `${r.start} - ${r.end}`
          })) || []);
       };
       updateLogs();
    }
  }, [isOpen, sector]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[6000] flex items-center justify-center p-8 bg-white/80 backdrop-blur-3xl animate-fade-in pointer-events-auto font-outfit" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="w-full max-w-2xl max-h-[85vh] bg-white rounded-[3.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-slate-200 overflow-hidden flex flex-col relative z-[6001]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER: MISSION ARCHIVE */}
        <div className="p-10 border-b border-slate-100 flex justify-between items-start relative overflow-hidden bg-slate-50/50 group">
           <div className="absolute top-0 right-0 p-8 opacity-[0.03] -rotate-12 select-none pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
              <History size={240} className="text-slate-900" />
           </div>
           
           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                 <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse shadow-sm" />
                 <span className="text-[10px] font-black text-indigo-600/80 uppercase tracking-[0.5em]">{MANTRAS[sector] || MANTRAS.tirupati}</span>
              </div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none font-outfit">Mission Archive</h2>
              <p className="mt-3 text-[11px] text-slate-400 font-black uppercase tracking-[0.3em]">Temporal Orchestration Matrix // IST ZONE</p>
           </div>
           
           <button 
             onClick={onClose}
             className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all active:scale-90 shadow-sm"
           >
              <X size={24} />
           </button>
        </div>

        {/* LOGS FEED */}
        <div className="flex-1 overflow-y-auto p-10 space-y-4 sacred-scrollbar relative z-10">
            {logs.length > 0 ? (
              <div className="space-y-4">
                 <AnimatePresence>
                 {logs.map((log, i) => (
                   <MissionLogItem key={i} {...log} index={i} />
                 ))}
                 </AnimatePresence>
              </div>
           ) : (
             <div className="py-32 text-center flex flex-col items-center gap-6">
                <div className="relative">
                   <div className="absolute -inset-4 bg-indigo-500/10 blur-2xl rounded-full animate-pulse" />
                   <Loader2 size={48} className="text-indigo-600 animate-spin relative z-10" />
                </div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] animate-pulse">Synchronizing Neural History...</p>
             </div>
           )}
        </div>

        {/* FOOTER: SYSTEM STATUS */}
        <div className="p-10 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                 <div className="absolute inset-0 bg-emerald-500/20 blur-lg rounded-full animate-ping" />
                 <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
              </div>
              <div className="flex flex-col">
                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Integrity Shield</span>
                 <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Active Sync</span>
              </div>
           </div>
           <button 
             onClick={onClose}
             className="px-10 py-5 bg-indigo-600 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-indigo-700 transition-all shadow-lg active:scale-95 flex items-center gap-3"
           >
              Dismiss Console <ChevronRight size={16} />
           </button>
        </div>
      </motion.div>
    </div>
    );
};


export default RitualLogs;
