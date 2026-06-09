import React, { useState, useEffect } from 'react';
import { 
   Activity, Users, Zap, MapPin, 
   TrendingUp, TrendingDown, Clock, 
   Shield, AlertCircle, ChevronRight, 
   Filter, Wind, Droplets, Sun, Database, Footprints, Cpu, 
   LifeBuoy, Megaphone, Siren, HeartPulse, RefreshCcw, ShieldAlert, DoorOpen, AlertTriangle, Eye, ShieldCheck, Bus, Map as MapIcon, Database as DataIcon, Activity as ActivityIcon, Activity as HeartIcon, Activity as LogIcon, Activity as GridIcon, CloudRain, Ticket, Sparkles, ShoppingBag, Terminal, Flame, Info, Globe, Layers, Bot, Bookmark
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CrowdPredictor from './CrowdPredictor';
import PrasadamPredictor from './PrasadamPredictor';
import { getAiGridNarrative } from '../services/liveDataService';
import { persistenceService } from '../services/persistenceService';

import SabarimalaIcon from '../assets/gods/ayyappa.png';
import VijayawadaIcon from '../assets/gods/durga.png';
import SrisailamIcon from '../assets/gods/mallikarjuna.png';
import SimhachalamIcon from '../assets/gods/narasimha.png';
import AnnavaramIcon from '../assets/gods/satyanarayana.png';
import TirupatiIcon from '../assets/gods/venkateswara.png';

const SectorIntelligence = ({ 
  existingData, onLocatePlace, showGhatTraffic, setGhatTraffic, 
  showPACMarkers, setPACMarkers, showCrowdMarkers, setCrowdMarkers, 
  showGoogleTraffic, setGoogleTraffic, showEvacuationRoutes, setEvacuationRoutes, 
  showWeather, setWeather, showTransit, setTransit,
  onGridTour, isOptimizing, setIsOptimizing, nextSyncIn, lastSync,  
  sector = 'tirupati', transitFleet = [],
  isVisionActive, setIsVisionActive, visionDensity, onReportIncident,
  globalGrid, onRefresh
}) => {
  const [activeFilter, setActiveFilter] = useState('ALL'); // ALL, HILL, CITY
  const [hoveredCard, setHoveredCard] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);

  useEffect(() => {
     setBookmarks(persistenceService.loadBookmarks());
  }, []);

  const handleToggleBookmark = (id) => {
     const updated = persistenceService.toggleBookmark(id);
     setBookmarks(updated);
  };

  // Import narrative engine

  // CRITICAL RESILIENCE GUARD
  if (!existingData || !existingData.grid_health) return (
     <div className="w-[420px] h-screen bg-slate-50 flex items-center justify-center border-r border-slate-200">
        <div className="flex flex-col items-center gap-6">
           <div className="relative">
              <Zap size={40} className="text-indigo-600 animate-pulse" />
              <div className="absolute inset-0 bg-indigo-500/10 blur-2xl animate-ping rounded-full" />
           </div>
           <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] opacity-60">Connecting to Temple Servers...</span>
        </div>
     </div>
  );

  const liveData = existingData;
  const IS_TIRUPATI = sector === 'tirupati';

  const SECTOR_METADATA = {
     tirupati: { name: 'Venkateswara AI', deity: 'Om Namo Venkatesaya', icon: TirupatiIcon, hillNodes: ['vqc', 'mahadwaram', 'ladu', 'pushkarini', 'sarvadarshan'], accent: '#eab308' },
     vijayawada: { name: 'Kanaka Durga AI', deity: 'Om Namo Durgaye', icon: VijayawadaIcon, hillNodes: ['temple', 'mukha_mandapam'], accent: '#10b981' },
     srisailam: { name: 'Srisailam AI Hub', deity: 'Om Namah Shivaya', icon: SrisailamIcon, hillNodes: ['temple', 'pathala_ganga'], accent: '#f97316' },
     simhachalam: { name: 'Narasimha AI', deity: 'Om Namo Narasimhaya', icon: SimhachalamIcon, hillNodes: ['temple', 'bus_stand'], accent: '#fbbf24' },
     annavaram: { name: 'Annavaram AI', deity: 'Om Namo Satyanarayanaya', icon: AnnavaramIcon, hillNodes: ['temple', 'vratam_hall'], accent: '#3b82f6' },
     sabarimala: { name: 'Sabarimala AI Hub', deity: 'Swamiye Saranam Ayyappa', icon: SabarimalaIcon, hillNodes: ['temple_sanctum', 'pathinettampadi', 'marakkoottam'], accent: '#14b8a6' },
     madurai_meenakshi: { name: 'Meenakshi AI', deity: 'Om Shakti', icon: VijayawadaIcon, hillNodes: ['temple', 'gopuram'], accent: '#ec4899' },
     varanasi_kashi: { name: 'Kashi AI Hub', deity: 'Har Har Mahadev', icon: SrisailamIcon, hillNodes: ['temple', 'ghat'], accent: '#6366f1' },
     puri_jagannath: { name: 'Jagannath AI', deity: 'Jai Jagannath', icon: TirupatiIcon, hillNodes: ['temple', 'beach'], accent: '#f59e0b' },
     kedarnath: { name: 'Kedarnath AI', deity: 'Om Namah Shivaya', icon: SrisailamIcon, hillNodes: ['temple', 'trek'], accent: '#cbd5e1' },
     badrinath: { name: 'Badrinath AI', deity: 'Om Namo Narayanaya', icon: TirupatiIcon, hillNodes: ['temple', 'mana'], accent: '#fb923c' },
     somnath: { name: 'Somnath AI', deity: 'Jai Somnath', icon: SrisailamIcon, hillNodes: ['temple', 'coast'], accent: '#22d3ee' }
  };

  const sectorMeta = SECTOR_METADATA[sector] || SECTOR_METADATA.tirupati;

  const ALL_NODE_COORDS = {
    tirupati: {
      'temple': [13.6833, 79.3474], 'vqc': [13.6850, 79.3480], 'alipiri': [13.6500, 79.4000], 'govindaraja': [13.6300, 79.4150], 'tiruchanoor': [13.6080, 79.4520],
      'PAC1': [13.6285, 79.4215], 'PAC2': [13.6280, 79.4195], 'PAC3': [13.6505, 79.4005], 'PAC4': [13.6295, 79.4175], 'PAC5': [13.6780125, 79.352546875],
      'railway_station': [13.6276, 79.4190], 'bus_stand': [13.6490, 79.4010]
    },
    vijayawada: {
       'temple': [16.5153, 80.6050], 'mukha_mandapam': [16.5150, 80.6045], 'durga_ghat': [16.5135, 80.6065], 'prakasam_barrage': [16.5065, 80.6045], 
       'railway_station': [16.5186, 80.6206], 'bus_stand': [16.5100, 80.6150]
    },
    simhachalam: {
       'temple': [17.7665, 83.2505], 'bus_stand': [17.7600, 83.2450], 'madhavadhara': [17.7500, 83.2700], 'rly_station': [17.7470, 83.2100], 
       'priority_counter': [17.7668, 83.2507], 'medical_center': [17.7660, 83.2500]
    },
    annavaram: {
       'temple': [17.281, 82.396], 'vratam_hall': [17.2815, 82.3965], 'pampa_reservoir': [17.275, 82.390], 'rly_station': [17.268, 82.398], 'downhill_gate': [17.270, 82.395]
    },
    srisailam: {
       'temple': [16.0740, 78.8680], 'pathala_ganga': [16.0820, 78.8750], 'sakshi_ganapathi': [16.0645, 78.8610], 'phaladhara': [16.0620, 78.8550], 'dornala_gate': [15.9320, 79.1150], 'mannanur_gate': [16.3200, 78.7800]
    },
    sabarimala: {
       'temple_sanctum': [9.4346, 77.0814], 'pathinettampadi': [9.4330, 77.0830], 'pamba_camp': [9.3804, 77.0022], 'marakkoottam': [9.4350, 77.0840], 
       'erumely': [9.4940, 76.9310], 'nilackal': [9.3550, 77.0240], 'medical_center': [9.4320, 77.0810], 'pada_padam': [9.4094, 77.0705], 
       'chan_padam': [9.4200, 77.0800], 'jothi_darshan': [9.4178, 77.1197], 'ganapathy_shrine': [9.4344, 77.0811]
    },
    madurai_meenakshi: {
       'temple': [9.9195, 78.1193], 'gopuram': [9.9190, 78.1190]
    },
    varanasi_kashi: {
       'temple': [25.3109, 83.0107], 'ghat': [25.3080, 83.0110]
    },
    puri_jagannath: {
       'temple': [19.8049, 85.8179], 'beach': [19.7950, 85.8250]
    },
    kedarnath: {
       'temple': [30.7352, 79.0669], 'trek': [30.7300, 79.0650]
    },
    badrinath: {
       'temple': [30.7433, 79.4938], 'mana': [30.7725, 79.4947]
    },
    somnath: {
       'temple': [20.8880, 70.4010], 'coast': [20.8870, 70.4000]
    }
  };

  const nodeCoords = ALL_NODE_COORDS[sector] || ALL_NODE_COORDS.tirupati;

  const filterData = (data, type) => {
    if (activeFilter === 'ALL') return data;
    if (type === 'PAC') {
       if (activeFilter === 'HILL') return data.filter(item => item.id === 'PAC5');
       if (activeFilter === 'CITY') return data.filter(item => item.id !== 'PAC5');
    }
    if (type === 'CROWD') {
       const hillNodes = sectorMeta.hillNodes;
       if (activeFilter === 'HILL') return data.filter(item => hillNodes.includes(item.id));
       if (activeFilter === 'CITY') return data.filter(item => !hillNodes.includes(item.id));
    }
    return data;
  };

  const filteredPACs = filterData(liveData?.pac_lockers || [], 'PAC');
  const filteredCrowds = filterData(liveData?.crowd_intelligence || [], 'CROWD');

   const estimateHeadcount = () => {
      let total = 0;
      (liveData?.crowd_intelligence || []).forEach(item => {
         if (item.count) {
            if (typeof item.count === 'number') total += item.count;
            if (typeof item.count === 'string') {
               const m = item.count.match(/(\d{1,7})/);
               if (m) total += Number(m[1]);
            }
         }
         if (item.headcount && typeof item.headcount === 'number') total += item.headcount;
      });
      (liveData?.pac_lockers || []).forEach(lock => {
         if (!lock) return;
         if (typeof lock.count === 'number') total += lock.count;
      });
      const up = liveData?.traffic_intelligence?.up_ghat?.count || 0;
      const down = liveData?.traffic_intelligence?.down_ghat?.count || 0;
      total += (typeof up === 'number' ? up : 0) + (typeof down === 'number' ? down : 0);
      return total;
   };

   const estimatedHeadcount = estimateHeadcount();

  return (
    <div id="intelligence-sidebar" className="w-[420px] h-screen bg-white/80 backdrop-blur-3xl border-r border-slate-200 p-8 flex flex-col gap-8 z-[2000] shadow-[0_0_80px_rgba(0,0,0,0.05)] overflow-y-auto sacred-scrollbar relative select-none">
      
      {/* 🔮 BRANDING COMMAND HEADER */}
      <motion.div 
         initial={{ opacity: 0, x: -20 }}
         animate={{ opacity: 1, x: 0 }}
         className="flex flex-col gap-6 p-6 bg-slate-50/50 border border-slate-200 rounded-[2.5rem] relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-500 shadow-xl"
      >
         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Globe size={100} className="text-slate-400" />
         </div>

         <div className="flex items-center gap-6 w-full relative z-10">
            <div className="relative">
               <div className="absolute -inset-4 bg-indigo-500/5 blur-2xl rounded-full group-hover:animate-pulse" />
               <div className="w-20 h-20 rounded-[2rem] bg-white border border-slate-200 flex items-center justify-center p-1 shadow-xl group-hover:scale-105 group-hover:rotate-3 transition-all duration-500">
                  <img 
                     src={sectorMeta.icon} 
                     alt="Deity" 
                     className="w-full h-full object-contain" 
                  />
               </div>
            </div>
            <div className="flex flex-col flex-1">
               <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-1">
                  {sectorMeta.deity}
               </div>
               <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-3 font-outfit">
                  {sectorMeta.name}
               </h2>
               <div className="flex items-center gap-3">
                  <button 
                     onClick={() => onLocatePlace(nodeCoords.temple, 17, sector, sectorMeta.name)}
                     className="flex-1 py-2 bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2"
                  >
                     <MapPin size={12} /> Sync Tactical View
                  </button>
               </div>
            </div>
         </div>
         
         <div className="grid grid-cols-2 gap-4 relative z-10">
            <div className="bg-white border border-slate-100 p-4 rounded-2xl flex flex-col shadow-sm">
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Grid Health</span>
               <span className="text-xl font-black text-emerald-600 font-mono tracking-tighter">
                  {liveData?.grid_health || '92'}%
               </span>
            </div>
            <div className="bg-white border border-slate-100 p-4 rounded-2xl flex flex-col shadow-sm">
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Souls</span>
               <span className="text-xl font-black text-indigo-600 font-mono tracking-tighter">
                  {estimatedHeadcount.toLocaleString()}
               </span>
            </div>
         </div>

         <div className="w-full bg-slate-100/50 rounded-2xl py-3 flex justify-center items-center gap-6 border border-slate-200">
            <div className="flex items-center gap-2">
               <Activity size={12} className={`text-emerald-500 ${nextSyncIn >= 28 ? 'animate-pulse' : ''}`} />
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  {nextSyncIn >= 28 ? 'SYSTEM_LOCKED' : `PULSE: ${nextSyncIn}S`}
               </span>
            </div>
            <div className="h-3 w-px bg-slate-200" />
            <div className="flex items-center gap-4">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  {lastSync}
               </span>
               <button 
                  onClick={onRefresh}
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-indigo-600 transition-all active:rotate-180"
                  title="Force Sector Refresh"
               >
                  <RefreshCcw size={12} />
               </button>
            </div>
         </div>
      </motion.div>

      {/* 🧠 TEMPLE BRIEF (V15.0) */}
      <motion.section 
         initial={{ opacity: 0, scale: 0.95 }}
         animate={{ opacity: 1, scale: 1 }}
         className="flex flex-col gap-4 p-6 bg-white border border-slate-200 rounded-[2.5rem] relative overflow-hidden shadow-sm hover:shadow-md transition-all"
      >
         <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2">
               <Bot size={16} className="text-indigo-600" />
               <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Temple Status Summary</h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${liveData?.grid_health > 75 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
               {liveData?.grid_health > 75 ? 'OPTIMAL' : 'HEAVY PRESSURE'}
            </div>
         </div>

         <div className="flex gap-4 items-start">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${liveData?.grid_health > 75 ? 'bg-emerald-500 text-white' : 'bg-orange-500 text-white'}`}>
               {liveData?.grid_health > 75 ? <TrendingDown size={24} /> : <TrendingUp size={24} />}
            </div>
            <div className="flex flex-col gap-1">
               <span className="text-[11px] font-bold text-slate-900 leading-tight">
                  {liveData?.grid_health > 75 ? 'AI Suggests: Best time to proceed.' : 'AI Suggests: Buffer arrival by 1 hour.'}
               </span>
               <p className="text-[9px] text-slate-500 leading-relaxed italic">
                  "{getAiGridNarrative(liveData)}"
               </p>
            </div>
         </div>
         
         <div className="flex items-center gap-6 mt-2 pt-4 border-t border-slate-100">
            <div className="flex flex-col">
               <span className="text-[8px] font-black text-slate-400 uppercase mb-1">Grid Status</span>
               <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${liveData?.grid_health > 85 ? 'bg-emerald-500' : 'bg-yellow-500'} animate-pulse`} />
                  <span className="text-[10px] font-black text-slate-900">{liveData?.grid_health > 85 ? 'CLEAR' : 'CROWDED'}</span>
               </div>
            </div>
            <div className="flex flex-col">
               <span className="text-[8px] font-black text-slate-400 uppercase mb-1">Transit Window</span>
               <span className="text-[10px] font-black text-slate-900">OPEN (FAST)</span>
            </div>
         </div>
      </motion.section>

      {/* 🚨 AI ANOMALY ALERT */}
      {liveData?.anomaly?.detected && (
         <motion.section 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-4 p-6 bg-red-50 border border-red-200 rounded-[2.5rem] relative overflow-hidden shadow-xl"
         >
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <ShieldAlert size={80} className="text-red-500 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 relative z-10">
               <div className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
               <h3 className="text-[10px] font-black text-red-600 uppercase tracking-[0.4em]">AI ANOMALY DETECTED</h3>
            </div>
            <p className="text-[11px] font-bold text-red-700 leading-snug relative z-10">
               {liveData.anomaly.message}
            </p>
            <button 
               onClick={() => setEvacuationRoutes(!showEvacuationRoutes)}
               className="w-full py-3 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all mt-2 relative z-10 shadow-lg"
            >
               TRIGGER EVACUATION PROTOCOL
            </button>
         </motion.section>
      )}

      {/* 🚨 MISSION COMMAND ACTIONS */}
      <section className="flex flex-col gap-4">
         <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <ShieldAlert size={16} className="text-red-500" />
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Tactical Command Protocols</h3>
         </div>
         
         <div className="grid grid-cols-2 gap-4">
            <CommandBtn 
               icon={<HeartPulse size={20} />} 
               label="Medical SOS" 
               variant="danger"
               onClick={() => onReportIncident && onReportIncident('MEDICAL', 'Critical Node')}
            />
            <CommandBtn 
               icon={<Users size={20} />} 
               label="Gridlock" 
               variant="warning"
               onClick={() => onReportIncident && onReportIncident('CROWD', 'Congested Node')}
            />
            <CommandBtn 
               icon={<Flame size={20} />} 
               label="Hazard" 
               variant="hazard"
               onClick={() => onReportIncident && onReportIncident('SECURITY', 'Anomaly Node')}
            />
            <CommandBtn 
               icon={<MapIcon size={20} />} 
               label="Evacuate" 
               variant="info"
               onClick={() => setEvacuationRoutes(!showEvacuationRoutes)}
            />
         </div>
      </section>

      {/* 🎊 SACRED FESTIVAL DASHBOARD */}
      {liveData?.festival_pulse?.active && (
         <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6 p-6 bg-white border border-indigo-200 rounded-[3rem] relative overflow-hidden shadow-xl group"
         >
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
               <Sparkles size={80} className="text-indigo-600 rotate-12" />
            </div>

            <div className="flex flex-col relative z-10">
               <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_#6366f1]" />
                  <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Festival Protocol Active</h3>
               </div>
               <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2 font-outfit">
                  {liveData.festival_pulse.name}
               </h4>
               <div className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-600 text-[9px] font-black rounded-full uppercase tracking-widest border border-indigo-100 w-fit">
                  Phase: {liveData.festival_pulse.status || liveData.festival_pulse.phase || 'PEAK'}
               </div>
            </div>

            {liveData.festival_pulse.tickets && (
               <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100">
                  <div className="flex items-center gap-2 mb-4">
                     <Ticket size={14} className="text-indigo-600" />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Inventory Telemetry</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     {Object.entries(liveData.festival_pulse.tickets).map(([tier, status]) => (
                        <div key={tier} className="flex flex-col gap-1.5 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm">
                           <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{tier.replace('rs', 'Rs. ')}</span>
                           <span className={`text-[10px] font-black ${status === 'AVAILABLE' ? 'text-emerald-600' : 'text-red-600'}`}>
                              {status}
                           </span>
                        </div>
                     ))}
                  </div>
               </div>
            )}

            <a 
               href={liveData.festival_pulse.official_link || liveData.festival_pulse.link} 
               target="_blank" rel="noreferrer"
               className="w-full py-5 bg-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-3 rounded-2xl shadow-lg transition-all hover:bg-indigo-700 active:scale-95"
            >
               <ShoppingBag size={16} /> OFFICIAL FESTIVAL PORTAL
            </a>
         </motion.section>
      )}

      {/* 🚨 AI PREDICTIVE ENGINES */}
      <div className="flex flex-col gap-8">
         <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Cpu size={16} className="text-indigo-600" />
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">AI Predictive Grid</h3>
         </div>
         <CrowdPredictor 
            sector={sector} 
            currentGridHealth={liveData?.grid_health || 85} 
            isFestival={liveData?.festival_pulse?.active}
         />
         {IS_TIRUPATI && <PrasadamPredictor metrics={liveData?.prasadam_metrics} />}
      </div>

      {/* 🔮 LIVE CAMERA STREAM */}
      <section className="flex flex-col gap-6 p-6 bg-slate-50 border border-slate-200 rounded-[3rem] relative overflow-hidden group shadow-xl">
         <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <Eye size={150} className="text-slate-200" />
         </div>

         <div className="flex items-center justify-between relative z-10">
            <div className="flex flex-col gap-1">
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Live Camera Hub</h3>
               </div>
               <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Feed Sync: Live</span>
            </div>
            <button 
               onClick={() => setIsVisionActive(!isVisionActive)}
               className={`flex items-center gap-3 px-4 py-2 border text-[9px] font-black rounded-2xl uppercase tracking-widest transition-all ${
                  isVisionActive 
                  ? 'bg-red-600 border-red-600 text-white animate-pulse shadow-lg' 
                  : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-500 hover:text-indigo-600 shadow-sm'
               }`}
            >
               {isVisionActive ? <Activity size={14} /> : <Eye size={14} />}
               {isVisionActive ? visionDensity : 'Activate'}
            </button>
         </div>

         <div className="relative aspect-video rounded-3xl overflow-hidden border border-slate-200 group/cam shadow-lg bg-slate-100">
            <div className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(circle,transparent_60%,rgba(0,0,0,0.3)_100%)]" />
            
            {liveData?.neural_cams?.[0]?.url ? (
               <img src={liveData.neural_cams[0].url} className="w-full h-full object-cover" alt="Cam" />
            ) : (
               <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2">
                     <RefreshCcw size={20} className="text-slate-400 animate-spin" />
                     <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Connecting camera...</span>
                  </div>
               </div>
            )}

            <div className="absolute bottom-4 left-4 z-30 flex flex-col gap-1">
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                  <span className="text-[10px] font-black text-white uppercase tracking-tighter drop-shadow-md">
                     {liveData?.neural_cams?.[0]?.name || 'Grid-Feed-01'}
                  </span>
               </div>
            </div>
         </div>

         <div className="flex flex-col gap-3 bg-white border border-slate-100 p-5 rounded-3xl relative z-10 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
               <Terminal size={12} className="text-indigo-600" />
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tactical Bulletins</span>
            </div>
            <div className="flex flex-col gap-3 max-h-[120px] overflow-y-auto pr-3 sacred-scrollbar">
               {(liveData?.bulletins || []).map((b, i) => (
                  <div key={i} className="flex gap-4 items-start p-2 hover:bg-slate-50 rounded-xl transition-colors">
                     <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${b.type === 'SAFETY' ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'}`} />
                     <p className="text-[10px] font-bold text-slate-600 leading-relaxed uppercase">{b.text}</p>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* PROJECT AMRIT OPTIMIZER */}
      <section className="flex flex-col gap-6 p-6 bg-emerald-50 border border-emerald-100 rounded-[3rem] relative overflow-hidden group shadow-xl">
         <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <RefreshCcw size={150} className="text-emerald-500 rotate-45" />
         </div>

         <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
               <Zap size={16} className={`text-emerald-600 ${isOptimizing ? 'animate-pulse' : ''}`} />
               <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em]">Project Amrit</h3>
            </div>
            <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${isOptimizing ? 'bg-emerald-500 text-white shadow-md' : 'bg-white border border-emerald-100 text-emerald-400'}`}>
               {isOptimizing ? 'Optimization_On' : 'Passive_Sync'}
            </div>
         </div>

         <div className="flex flex-col gap-4 relative z-10">
            <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-sm">
               <div className="flex justify-between items-center mb-2">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">System Efficiency</span>
                  <span className="text-[10px] font-black text-emerald-600 font-mono">{isOptimizing ? '98.7%' : '84.2%'}</span>
               </div>
               <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div animate={{ width: isOptimizing ? '98%' : '84%' }} className="h-full bg-emerald-500" />
               </div>
            </div>

            <button 
               onClick={() => setIsOptimizing(!isOptimizing)}
               className={`w-full py-5 rounded-2xl border font-black text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-3 transition-all active:scale-95 ${
                  isOptimizing 
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg' 
                  : 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-50 shadow-sm'
               }`}
            >
               {isOptimizing ? <RefreshCcw size={16} className="animate-spin" /> : <Zap size={16} />}
               {isOptimizing ? 'HALT OPTIMIZATION' : 'START GRID OPTIMIZATION'}
            </button>
         </div>
      </section>

      {/* SACRED BOOKMARKS (V18.5) */}
      {bookmarks.length > 0 && (
         <motion.section 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-col gap-4 p-6 bg-white border border-indigo-100 rounded-[2.5rem] relative overflow-hidden shadow-xl"
         >
            <div className="flex items-center gap-3 border-b border-indigo-50 pb-3">
               <Bookmark size={14} className="text-indigo-600" fill="currentColor" />
               <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Sacred Bookmarks</h3>
            </div>
            <div className="flex flex-wrap gap-2">
               {bookmarks.map(id => {
                  const node = (liveData?.crowd_intelligence || []).find(n => n.id === id) || { name: id };
                  return (
                     <button 
                        key={id}
                        onClick={() => nodeCoords[id] && onLocatePlace(nodeCoords[id], 17, sector, node.name)}
                        className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-xl text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                     >
                        <MapPin size={10} /> {node.name}
                     </button>
                  );
               })}
            </div>
         </motion.section>
      )}

      {/* SECTOR DATA LAYERS */}
      <div className="flex flex-col gap-6">
         <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
               <Filter size={14} className="text-slate-400" />
               <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.4em]">Sector Intelligence</h3>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
               {['ALL', 'HILL', 'CITY'].map(f => (
                  <button key={f} onClick={() => setActiveFilter(f)} className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${activeFilter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>
                     {f}
                  </button>
               ))}
            </div>
         </div>

         {/* CROWD DENSITY LAYER */}
         <div className="flex flex-col gap-4">
            {filteredCrowds.map(item => (
               <motion.div 
                  layout
                  key={item.id} 
                  onClick={() => nodeCoords[item.id] && onLocatePlace(nodeCoords[item.id])}
                  className="p-5 bg-white border border-slate-100 rounded-3xl hover:border-indigo-500/30 transition-all cursor-pointer group shadow-sm hover:shadow-md"
               >
                  <div className="flex justify-between items-start mb-3">
                     <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors font-outfit">{item.name}</span>
                     <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                        item.status === 'CRITICAL' ? 'bg-red-50 text-red-600 border border-red-100' : 
                        item.status === 'HEAVY' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
                        'bg-emerald-50 text-emerald-600 border border-emerald-100'
                     }`}>
                        {item.status}
                     </span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 leading-tight mb-3 line-clamp-1 group-hover:text-slate-700">{item.info}</p>
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1"><Users size={10} /> {item.headcount || '—'} SOULS</span>
                        <span className="flex items-center gap-1"><Clock size={10} /> {item.wait || '—'}M</span>
                     </div>
                     <button 
                        onClick={(e) => { e.stopPropagation(); handleToggleBookmark(item.id); }}
                        className={`p-2 rounded-lg border transition-all ${bookmarks.includes(item.id) ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-900'}`}
                     >
                        <Bookmark size={12} fill={bookmarks.includes(item.id) ? "currentColor" : "none"} />
                     </button>
                  </div>
               </motion.div>
            ))}
         </div>

         {/* PAC LOCKER LAYER */}
         <div className="grid grid-cols-1 gap-4">
            {filteredPACs.map(item => (
               <div key={item.id} className="p-5 bg-white border border-slate-100 rounded-3xl hover:border-indigo-500/30 transition-all cursor-pointer relative overflow-hidden group shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                     <div className="flex flex-col">
                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight font-outfit">{item.name}</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">MISSION LOCKER UNIT</span>
                     </div>
                     <span className={`text-lg font-black font-mono ${item.percent > 90 ? 'text-red-500' : 'text-indigo-600'}`}>{item.percent}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
                     <motion.div initial={{ width: 0 }} animate={{ width: `${item.percent}%` }} className={`h-full ${item.percent > 90 ? 'bg-red-500' : 'bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.4)]'}`} />
                  </div>
                  <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
                     <span>Load: {item.current} / {item.capacity}</span>
                     <span className="text-slate-300">Verified</span>
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* 📊 MISSION OPERATIONS CONTROL */}
      <div className="mt-8 flex flex-col gap-6">
         <div className="flex gap-4">
            <div className="flex-1 p-5 bg-white rounded-[2rem] border border-slate-200 flex flex-col justify-center shadow-md relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
               <div className="relative z-10">
                  <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em] mb-1">Global Readiness</div>
                  <div className="text-2xl font-black text-slate-900 tracking-tighter mb-1">{globalGrid?.overall_grid_readiness || 84}%</div>
                  <div className="flex items-center gap-2 text-[7px] font-black text-emerald-600 uppercase tracking-[0.2em] bg-emerald-50 py-1 px-2 rounded-full w-fit border border-emerald-100">
                     <Shield size={10} className="animate-pulse" /> Mission Optimal
                  </div>
               </div>
            </div>

            <div className="flex-1 flex flex-col gap-2">
               <div className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col gap-1 shadow-sm">
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Active Hubs</span>
                  <span className="text-xs font-black text-slate-900">{Object.keys(globalGrid?.sectors || {}).length || 12} Nodes</span>
               </div>
               <div className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col gap-1 shadow-sm">
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Fleet Pulse</span>
                  <span className="text-xs font-black text-slate-900">{(transitFleet?.length || 0)} Units</span>
               </div>
            </div>
         </div>

         <div className="p-6 bg-white rounded-[2.5rem] border border-slate-200 flex flex-col h-80 shadow-md relative overflow-hidden">
            <div className="absolute inset-0 bg-slate-50/50" />
            <div className="relative z-10 flex flex-col h-full">
               <div className="flex items-center justify-between mb-4 shrink-0">
                  <div className="flex items-center gap-3">
                     <Terminal size={14} className="text-indigo-600" />
                     <span className="text-[9px] font-black text-slate-900 uppercase tracking-[0.3em]">Activity Log</span>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
               </div>
               
               <div className="flex-1 overflow-y-auto sacred-scrollbar flex flex-col gap-4 pr-2">
                  {(globalGrid?.mission_log || []).map((log, i) => (
                     <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} key={i} className="flex gap-4 group">
                        <div className="flex flex-col items-center shrink-0">
                           <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 group-hover:scale-150 transition-transform" />
                           <div className="w-[1px] h-full bg-slate-100 mt-1" />
                        </div>
                        <div>
                           <div className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{log.time} • {log.sector}</div>
                           <div className="text-[10px] font-bold text-slate-600 leading-snug group-hover:text-slate-900 transition-colors uppercase">{log.event}</div>
                        </div>
                     </motion.div>
                  ))}
               </div>
            </div>
         </div>
      </div>

      {/* 🚀 COMMAND HUD FOOTER */}
      <div className="mt-auto pt-8 border-t border-slate-100 flex flex-col gap-4">
         <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-[2.5rem] flex items-center justify-between group hover:bg-emerald-100 transition-all shadow-sm">
            <div className="flex flex-col gap-1">
               <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-500" />
                  <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Mission Secured</span>
               </div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Grid v12.4 Stable // No Anomalies</span>
            </div>
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_15px_#10b981] animate-pulse" />
         </div>

         <div className="grid grid-cols-2 gap-4">
            <button onClick={() => setGhatTraffic(!showGhatTraffic)} className={`py-4 rounded-2xl border text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-sm ${showGhatTraffic ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}>
               <ActivityIcon size={14} /> Ghat View
            </button>
            <button onClick={() => setPACMarkers(!showPACMarkers)} className={`py-4 rounded-2xl border text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-sm ${showPACMarkers ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}>
               <Layers size={14} /> Layers
            </button>
            <button onClick={() => setWeather(!showWeather)} className={`py-4 rounded-2xl border text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-sm ${showWeather ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}>
               <CloudRain size={14} /> Weather
            </button>
            <button onClick={() => setTransit(!showTransit)} className={`py-4 rounded-2xl border text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-sm ${showTransit ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'}`}>
               <Bus size={14} /> Transit
            </button>
         </div>
      </div>
    </div>
  );
};

const CommandBtn = ({ icon, label, variant, onClick }) => {
   const styles = {
      danger: 'bg-rose-50 border-rose-100 text-rose-500 hover:bg-rose-500 hover:text-white',
      warning: 'bg-amber-50 border-amber-100 text-amber-600 hover:bg-amber-500 hover:text-white',
      hazard: 'bg-orange-50 border-orange-100 text-orange-500 hover:bg-orange-500 hover:text-white',
      info: 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white'
   };

   return (
      <button 
         onClick={onClick}
         className={`flex flex-col items-center justify-center gap-3 p-5 rounded-3xl border transition-all active:scale-95 shadow-sm hover:shadow-xl group/btn ${styles[variant]}`}
      >
         <div className="transition-transform group-hover/btn:scale-110 group-hover/btn:rotate-6">
            {icon}
         </div>
         <span className="text-[9px] font-black uppercase tracking-widest text-center">{label}</span>
      </button>
   );
};

export default SectorIntelligence;
