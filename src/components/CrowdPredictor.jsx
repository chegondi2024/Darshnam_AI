import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Clock, TrendingDown, 
  AlertTriangle, Calendar, Info, ShieldCheck, 
  MapPin, CheckCircle, ChevronRight, Activity, Cpu
} from 'lucide-react';
import { get24HourForecast, getOptimalVisitWindow } from '../services/predictionService';

const IntensityHeatmap = ({ forecast, currentHour }) => {
  return (
    <div className="relative mt-2 mb-8 h-10 w-full rounded-3xl bg-slate-100/50 overflow-hidden flex shadow-inner group grow-0 shrink-0 border border-slate-200 backdrop-blur-md">
      {forecast.map((f, i) => (
        <div 
          key={i} 
          className={`h-full flex-1 transition-all duration-700 ${
            f.intensity < 0.3 ? 'bg-emerald-500' :
            f.intensity < 0.6 ? 'bg-yellow-500' :
            f.intensity < 0.8 ? 'bg-orange-500' : 'bg-red-500'
          }`}
          style={{ 
            opacity: 0.1 + (f.intensity * 0.7),
            boxShadow: f.intensity > 0.8 ? 'inset 0 0 10px rgba(239,68,68,0.2)' : 'none'
          }}
          title={`${f.displayHour}: ${Math.round(f.intensity * 100)}% Intensity`}
        />
      ))}
      <div 
        className="absolute top-0 bottom-0 w-px bg-slate-400/20 shadow-[0_0_15px_rgba(0,0,0,0.1)] z-10"
        style={{ left: '0%' }}
      />
      <div className="absolute top-0 left-0 px-3 py-1 bg-white text-slate-900 text-[8px] font-black rounded-br-xl z-20 uppercase tracking-[0.2em] shadow-lg border-r border-b border-slate-100">NOW</div>
    </div>
  );
};

const CrowdPredictor = ({ sector = 'tirupati', currentGridHealth = 100, isFestival = false }) => {
  const [forecast, setForecast] = useState([]);
  const [bestWindow, setBestWindow] = useState(null);
  
  useEffect(() => {
    const weatherFactor = 1.0; 
    setForecast(get24HourForecast(sector, weatherFactor, isFestival));
    setBestWindow(getOptimalVisitWindow(sector));
  }, [sector, currentGridHealth, isFestival]);

  if (!bestWindow) return null;

  return (
    <div className="flex flex-col gap-6 group select-none">
      <div className="p-8 rounded-[3rem] relative overflow-hidden bg-white/80 backdrop-blur-3xl border border-slate-200 shadow-xl group/card transition-all hover:border-indigo-500/30">
         {/* GRID DECORATION */}
         <div className="absolute inset-0 living-grid-light opacity-[0.05] pointer-events-none" />
         
         <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-4">
                  <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600 border border-indigo-100 shadow-sm group-hover/card:scale-110 transition-transform">
                     <Cpu size={22} className="animate-pulse" />
                  </div>
                  <div className="flex flex-col">
                     <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-1">Neural Forecast</div>
                     <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">AI Intent Matrix</h3>
                  </div>
               </div>
               <div className="px-3 py-1 rounded-full border border-slate-100 bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest font-mono">
                  SYNC_v12.4
               </div>
            </div>

            <div className="flex items-center justify-between mb-4 px-1">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  24H Intensity Prediction
               </p>
               <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Active_Scan</span>
            </div>

            <IntensityHeatmap forecast={forecast} currentHour={new Date().getHours()} />

            {/* RECOMMENDATION BLOCK */}
            <motion.div 
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               className="p-6 bg-emerald-50/50 border border-emerald-100 rounded-[2.5rem] shadow-sm relative overflow-hidden group/opt"
            >
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/opt:opacity-10 transition-opacity">
                  <TrendingDown size={60} className="text-emerald-500 -rotate-12" />
               </div>

               <div className="flex items-center gap-3 mb-4 relative z-10">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100/50 border border-emerald-200 flex items-center justify-center shadow-sm">
                     <TrendingDown size={20} className="text-emerald-600" />
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Optimal Grid Access</span>
                     <span className="text-[8px] font-black text-emerald-500/60 uppercase tracking-widest">High Probability Saving</span>
                  </div>
               </div>
               
               <div className="flex items-center justify-between relative z-10">
                  <div className="flex flex-col">
                     <div className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2 font-outfit">
                        {bestWindow.startTime} <span className="text-slate-400 font-normal lowercase italic text-lg tracking-normal">to</span> {bestWindow.endTime}
                     </div>
                     <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Est. {bestWindow.intensity < 0.4 ? '1.5h' : '4h'} Wait</span>
                        <div className="w-1 h-1 rounded-full bg-slate-200" />
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Priority Flow</span>
                     </div>
                  </div>
                  <div className="bg-emerald-600 px-5 py-3 rounded-2xl shadow-lg flex flex-col items-center min-w-[80px] group-hover/opt:scale-110 transition-transform">
                     <span className="text-2xl font-black text-white leading-none font-mono">{bestWindow.savingPercent}%</span>
                     <span className="text-[9px] font-black text-white/70 uppercase tracking-widest mt-1">SAVES</span>
                  </div>
               </div>
            </motion.div>
         </div>
      </div>

      {/* MISSION MANDATE CARD */}
      <div className="p-6 bg-slate-50 rounded-[2.5rem] relative overflow-hidden flex items-center gap-6 border border-slate-200 shadow-sm group/tip transition-all hover:border-indigo-500/30 hover:bg-white">
         <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-50" />
         <div className="relative">
            <div className="absolute inset-0 bg-indigo-500/5 blur-xl rounded-full opacity-0 group-hover/tip:opacity-100 transition-opacity" />
            <div className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 group-hover/tip:bg-indigo-600 group-hover/tip:text-white transition-all duration-500 shadow-sm relative z-10">
               <Clock size={20} />
            </div>
         </div>
         <div className="flex flex-col relative z-10 flex-1">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-1 group-hover:text-indigo-600/60 transition-colors">Mission Mandate</div>
            <div className="text-[13px] font-black text-slate-900 uppercase tracking-wider leading-tight group-hover:text-indigo-600 transition-colors font-outfit">
               {bestWindow.intensity < 0.4 ? 'SACRED HUB OPTIMAL. COMMENCE JOURNEY.' : 'GRID CONGESTION. DELAY DEPLOYMENT.'}
            </div>
         </div>
         <ChevronRight size={20} className="text-slate-300 ml-auto group-hover/tip:text-indigo-600 group-hover/tip:translate-x-1 transition-all" />
      </div>
    </div>
  );
};

export default CrowdPredictor;
