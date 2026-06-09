import React from 'react';
import { motion } from 'framer-motion';
import { History, MapPin, Calendar, Clock } from 'lucide-react';

const HistoricalTimeline = ({ templeName, timeline = [], nearby = [] }) => {
  return (
    <div className="flex flex-col gap-6 p-4 max-w-sm">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-600">
          <History size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Temple Chronicles</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{templeName}</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative pl-6 flex flex-col gap-6">
        <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-slate-100" />
        
        {timeline.length > 0 ? timeline.map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative"
          >
            <div className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-white border-2 border-indigo-500 shadow-sm" />
            <div className="flex items-center gap-2 mb-1">
              <Calendar size={10} className="text-slate-400" />
              <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{item.year}</span>
            </div>
            <p className="text-[11px] font-bold text-slate-800 leading-snug">{item.event}</p>
          </motion.div>
        )) : (
          <p className="text-[10px] text-slate-400 italic">Historical records for this sanctum are being synchronized...</p>
        )}
      </div>

      {/* Nearby Sacred Places */}
      {nearby.length > 0 && (
        <div className="mt-2">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={12} className="text-emerald-500" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Proximal Sacred Hubs</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {nearby.map((place, i) => (
              <div 
                key={i}
                className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2 hover:border-emerald-500/30 transition-all cursor-pointer group"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover:animate-ping" />
                <span className="text-[9px] font-black text-slate-700 uppercase">{place.name}</span>
                <span className="text-[8px] text-slate-400 font-mono">{place.distance}m</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoricalTimeline;
