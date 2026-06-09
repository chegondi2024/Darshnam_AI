import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
   X, Activity, Users, Clock, Zap, MapPin, 
   TrendingUp, Cloud, Thermometer, ShieldCheck, 
   Globe, Cpu, Database, LayoutGrid, Terminal, Info
} from 'lucide-react';
import WaitInfoModal from './WaitInfoModal';

import SabarimalaIcon from '../assets/gods/ayyappa.png';
import VijayawadaIcon from '../assets/gods/durga.png';
import SrisailamIcon from '../assets/gods/mallikarjuna.png';
import SimhachalamIcon from '../assets/gods/narasimha.png';
import AnnavaramIcon from '../assets/gods/satyanarayana.png';
import TirupatiIcon from '../assets/gods/venkateswara.png';

const GlobalHubTelemetry = ({ isOpen, onClose, allSectorsData }) => {
   const [showWaitInfo, setShowWaitInfo] = React.useState(false);
   const [waitInfoSector, setWaitInfoSector] = React.useState(null);

   // Debug: log when help modal opens
   React.useEffect(() => {
     console.log('Help modal state changed:', {showWaitInfo, waitInfoSector});
   }, [showWaitInfo, waitInfoSector]);

  if (!isOpen) return null;

  const sectors = [
    { id: 'tirupati', name: 'Tirupati', mantra: 'Om Namo Venkatesaya', icon: TirupatiIcon, color: 'text-yellow-500' },
    { id: 'vijayawada', name: 'Vijayawada', mantra: 'Om Namo Durgaye', icon: VijayawadaIcon, color: 'text-emerald-500' },
    { id: 'srisailam', name: 'Srisailam', mantra: 'Om Namah Shivaya', icon: SrisailamIcon, color: 'text-orange-500' },
    { id: 'simhachalam', name: 'Simhachalam', mantra: 'Om Namo Narasimhaya', icon: SimhachalamIcon, color: 'text-yellow-400' },
    { id: 'annavaram', name: 'Annavaram', mantra: 'Om Namo Satyanarayanaya', icon: AnnavaramIcon, color: 'text-indigo-400' },
    { id: 'sabarimala', name: 'Sabarimala', mantra: 'Swamiye Saranam Ayyappa', icon: SabarimalaIcon, color: 'text-teal-400' },
    { id: 'madurai_meenakshi', name: 'Madurai', mantra: 'Om Shakti', icon: VijayawadaIcon, color: 'text-pink-400' },
    { id: 'varanasi_kashi', name: 'Varanasi', mantra: 'Har Har Mahadev', icon: SrisailamIcon, color: 'text-indigo-400' },
    { id: 'puri_jagannath', name: 'Puri', mantra: 'Jai Jagannath', icon: TirupatiIcon, color: 'text-amber-400' },
    { id: 'kedarnath', name: 'Kedarnath', mantra: 'Om Namah Shivaya', icon: SrisailamIcon, color: 'text-slate-300' },
    { id: 'badrinath', name: 'Badrinath', mantra: 'Om Namo Narayanaya', icon: TirupatiIcon, color: 'text-orange-400' },
    { id: 'somnath', name: 'Somnath', mantra: 'Jai Somnath', icon: SrisailamIcon, color: 'text-cyan-400' }
  ];

  return (
    <div className="fixed inset-0 z-[8000] bg-white/80 backdrop-blur-3xl flex items-center justify-center p-8 overflow-hidden select-none" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-7xl h-[90vh] bg-white rounded-[4rem] border border-slate-200 shadow-[0_50px_120px_rgba(0,0,0,0.1)] flex flex-col relative overflow-hidden"
      >
        {/* CINEMATIC BACKGROUND */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
           <div className="absolute inset-0 bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
           <div className="absolute -top-[20%] -left-[10%] w-[800px] h-[800px] rounded-full border-[40px] border-indigo-500 animate-spin-slow opacity-10" />
           <div className="absolute -bottom-[20%] -right-[10%] w-[600px] h-[600px] rounded-full border-[20px] border-slate-400 animate-spin-slow-reverse opacity-10" />
        </div>

        {/* TOP BAR */}
        <div className="shrink-0 p-10 flex items-center justify-between border-b border-slate-100 relative z-10 bg-white/50">
           <div className="flex items-center gap-8">
              <div className="relative">
                 <div className="absolute -inset-4 bg-indigo-500/10 blur-2xl rounded-full animate-pulse" />
                 <div className="w-20 h-20 bg-white border border-slate-200 rounded-[2rem] flex items-center justify-center shadow-xl relative z-10">
                    <Globe size={40} className="text-indigo-600" />
                 </div>
              </div>
              <div className="flex flex-col">
                 <div className="flex items-center gap-3 mb-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em]">Sacred Grid Telemetry Hub</span>
                 </div>
                 <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">Live Mission Dispatch</h2>
              </div>
           </div>
           
                <div className="flex items-center gap-10">
              <div className="hidden lg:flex gap-10">
                 <StatItem icon={<Activity size={18} />} label="Grid Health" value="OPTIMAL" color="text-emerald-600" />
                 <StatItem icon={<Users size={18} />} label="Total Flow" value="ACTIVE" color="text-indigo-600" />
                 <StatItem icon={<Database size={18} />} label="Node Sync" value="100%" color="text-amber-600" />
              </div>
                     <div className="flex items-center gap-3">
                                                <button onClick={(e) => { e.stopPropagation(); console.log('Global Help clicked'); setWaitInfoSector(null); setShowWaitInfo(true); }} title="Explain wait times" className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all shadow-sm">
                            <Info size={16} className="text-indigo-600" />
                         </button>
                        <button 
                           onClick={onClose}
                           className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-90 text-slate-400 shadow-sm"
                        >
                           <X size={24} />
                        </button>
                     </div>
           </div>
        </div>

        {/* GRID CONTENT */}
        <div className="flex-1 overflow-y-auto p-12 sacred-scrollbar relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              <AnimatePresence>
              {sectors.map((s, idx) => (
                 <HubCard key={s.id} sector={s} data={allSectorsData?.[s.id]} index={idx} onExplain={(id)=>{console.log('Help clicked for', id); setWaitInfoSector(id); setShowWaitInfo(true);}} />
              ))}
              </AnimatePresence>
            </div>
        </div>

        {/* FOOTER */}
        <div className="shrink-0 p-8 border-t border-slate-100 bg-slate-50/80 backdrop-blur-2xl flex items-center justify-between relative z-20">
           <div className="flex items-center gap-4">
              <Terminal size={16} className="text-indigo-600" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Grid v12.4 Secure // Open API Handshake Verified</span>
           </div>
           <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Global Linkage: Nominal</span>
           </div>
        </div>
      </motion.div>
      {showWaitInfo && (
         <WaitInfoModal open={showWaitInfo} sectorId={waitInfoSector} onClose={()=>{setShowWaitInfo(false); setWaitInfoSector(null);}} />
      )}
    </div>
  );
};

const HubCard = ({ sector, data, index, onExplain }) => {
    const health = data?.grid_health || 90;
    const parts = { free: data?.darshan_metrics?.free_waiting?.value ?? '--', ticket: data?.darshan_metrics?.ticket_waiting?.value ?? '--' };
    const freeUnitRaw = data?.darshan_metrics?.free_waiting?.unit || 'H';
    const ticketUnitRaw = data?.darshan_metrics?.ticket_waiting?.unit || 'H';
    const normalizeUnit = (u) => {
      const lowered = (u || '').toString().toLowerCase();
      if (lowered.startsWith('h')) return 'hr';
      return lowered;
    };
    const freeUnit = normalizeUnit(freeUnitRaw);
    const ticketUnit = normalizeUnit(ticketUnitRaw);
    const waitStr = (parts.free === '--' && parts.ticket === '--')
      ? '--'
      : `${parts.free}${freeUnit ? ' ' + freeUnit : ''}/${parts.ticket}${ticketUnit ? ' ' + ticketUnit : ''}`;
   const waitTrendUp = (typeof parts.free === 'number' && parts.free > 5);
   const temp = data?.weather?.temp || '--';
   const condition = data?.weather?.condition || 'UNKNOWN';

   return (
      <motion.div 
         initial={{ opacity: 0, y: 30 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: index * 0.05 }}
         whileHover={{ y: -10, scale: 1.02 }}
         className="group p-8 bg-white border border-slate-100 rounded-[3.5rem] relative overflow-hidden transition-all duration-500 hover:border-indigo-500/30 shadow-sm hover:shadow-xl flex flex-col gap-8"
      >
         {/* HUB DEITY ICON BACKGROUND */}
         <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
            <img src={sector.icon} alt="" className="w-40 h-40 object-contain grayscale" />
         </div>

         <div className="flex items-center gap-6 relative z-10">
            <div className="relative">
               <div className="absolute inset-0 bg-indigo-500/5 blur-xl rounded-full" />
               <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center p-1 shadow-md relative z-10">
                  <img src={sector.icon} alt={sector.name} className="w-full h-full object-contain" />
               </div>
            </div>
            <div className="flex flex-col">
               <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1 font-outfit">{sector.name}</h3>
               <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black uppercase tracking-widest ${sector.color}`}>{sector.mantra}</span>
                  <div className="w-1 h-1 rounded-full bg-slate-200" />
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">SEC: {sector.id.split('_')[0].toUpperCase()}</span>
               </div>
            </div>
         </div>

         {/* NEURAL SCANNER (V12.5) */}
         <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent -translate-y-full group-hover:translate-y-[400px] transition-all duration-[3000ms] ease-linear pointer-events-none opacity-0 group-hover:opacity-100" />

         <div className="grid grid-cols-2 gap-4 relative z-10">
            {data?.source === 'PRODUCTION_FALLBACK_SYNC' && (
              <div className="col-span-2 p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-xl text-[10px] font-bold uppercase tracking-wide">
                Fallback Sync Active: Live Data Unreachable
              </div>
            )}
            <DataPoint 
               icon={<Clock size={16} />} 
               label="Current Wait" 
               value={waitStr} 
               sub={data?.darshan_metrics?.free_waiting?.label || 'Sarva Darshan'}
               color="text-amber-600"
               trend={waitTrendUp ? 'up' : 'down'}
            />
            <DataPoint 
               icon={<Activity size={16} />} 
               label="Grid Health" 
               value={`${health}%`} 
               sub={health > 80 ? 'Optimal' : health > 60 ? 'Stable' : 'Critical'}
               color={health > 80 ? 'text-emerald-600' : health > 60 ? 'text-amber-600' : 'text-red-600'}
            />
            <DataPoint 
               icon={<Thermometer size={16} />} 
               label="Meteorology" 
               value={`${temp}°C`} 
               sub={condition}
               color="text-indigo-600"
            />
            <DataPoint 
               icon={<ShieldCheck size={16} />} 
               label="Status" 
               value="ACTIVE" 
               sub="Syncing Live"
               color="text-emerald-600"
            />
         </div>

         <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden relative z-10 shadow-inner">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${health}%` }}
               className={`h-full ${health > 80 ? 'bg-emerald-500' : health > 60 ? 'bg-amber-500' : 'bg-red-500'}`} 
            />
         </div>

         <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Neural Link Est.</span>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); onExplain && onExplain(sector.id); }} title="Explain wait times" className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center hover:bg-slate-100 text-indigo-600">
                   <Info size={14} />
                </button>
               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Mission Hub {sector.id.toUpperCase()}</span>
            </div>
         </div>
      </motion.div>
   );
};

const DataPoint = ({ icon, label, value, sub, color, trend }) => (
   <div className="bg-slate-50/50 p-4 rounded-3xl border border-slate-100 flex flex-col hover:bg-white transition-colors relative group/dp shadow-sm">
      <div className="flex items-center justify-between mb-2">
         <div className="flex items-center gap-2">
            <div className={`${color} opacity-60 group-hover/dp:opacity-100 transition-opacity`}>{icon}</div>
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
         </div>
         {trend && (
            <div className={`${trend === 'up' ? 'text-red-500' : 'text-emerald-500'} scale-75`}>
               {trend === 'up' ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
            </div>
         )}
      </div>
      <div className="text-xl font-black text-slate-900 font-mono tracking-tighter leading-none mb-1 group-hover/dp:translate-x-1 transition-transform">{value}</div>
      <div className="text-[8px] font-black text-slate-500 uppercase tracking-tight">{sub}</div>
      <div className={`absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent opacity-0 group-hover/dp:opacity-100 transition-opacity`} />
   </div>
);

const StatItem = ({ icon, label, value, color }) => (
   <div className="flex items-center gap-4">
      <div className={`p-3 bg-slate-50 rounded-xl border border-slate-100 ${color} shadow-sm`}>{icon}</div>
      <div className="flex flex-col">
         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
         <span className={`text-sm font-black uppercase tracking-tight ${color}`}>{value}</span>
      </div>
   </div>
);

export default GlobalHubTelemetry;
