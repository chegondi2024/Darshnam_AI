import React, { useState, useEffect } from 'react';
import { Calendar, Users, Info, ChevronRight, Zap, Sparkles, X, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getUpcomingFestivals, getCrowdColor, formatFestivalDate, getDaysUntil } from '../services/festivalService';

const FestivalBanner = ({ sector = 'all', onSelectFestival }) => {
  const [festivals, setFestivals] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const upcoming = getUpcomingFestivals(30); // Next 30 days
    const filtered = sector === 'all' ? upcoming : upcoming.filter(f => f.sector === sector);
    setFestivals(filtered);
  }, [sector]);

  useEffect(() => {
    if (festivals.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % festivals.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [festivals]);

  if (!isVisible || festivals.length === 0) return null;

  const current = festivals[currentIndex];
  const crowdStyle = getCrowdColor(current.crowd);
  const daysUntil = getDaysUntil(current.date);

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[10000] w-[90%] max-w-[800px] pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ y: -50, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -20, opacity: 0, scale: 0.95 }}
          className="pointer-events-auto relative group"
        >
          {/* Luminous Glass Container */}
          <div className="bg-white/90 backdrop-blur-3xl border border-white/20 rounded-[2.5rem] p-5 flex items-center gap-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-transparent to-transparent opacity-50" />
            
            {/* Festival Pulse Indicator */}
            <div className="relative shrink-0">
               <div className={`w-16 h-16 rounded-[1.5rem] ${crowdStyle.bg} flex items-center justify-center shadow-lg shadow-indigo-500/20 relative z-10`}>
                  <Calendar size={28} className="text-white" />
               </div>
               <div className={`absolute inset-0 rounded-[1.5rem] ${crowdStyle.bg} animate-ping opacity-20`} />
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col min-w-0">
               <div className="flex items-center gap-3 mb-1.5">
                  <span className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] ${crowdStyle.bg} text-white`}>
                     {daysUntil === 0 ? 'Happening Today' : `${daysUntil} Days Away`}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{current.sector} HUB</span>
               </div>
               <h3 className="text-xl font-black text-slate-900 truncate uppercase tracking-tighter leading-tight">
                  {current.name}
               </h3>
               <p className="text-[11px] text-slate-500 font-medium leading-relaxed truncate opacity-80">
                  {current.desc}
               </p>
            </div>

            {/* Tactical Intel Section */}
            <div className="hidden md:flex flex-col items-end gap-2 border-l border-slate-100 pl-6 shrink-0">
               <div className="flex items-center gap-2">
                  <Users size={14} className={crowdStyle.text} />
                  <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Crowd: {current.crowd}</span>
               </div>
               <div className="flex items-center gap-2">
                  <Bell size={14} className="text-indigo-500" />
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Alert Active</span>
               </div>
            </div>

            {/* Action Button */}
            <button 
               onClick={() => onSelectFestival(current)}
               className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-indigo-600 transition-all active:scale-90 group-hover:shadow-xl group-hover:shadow-indigo-500/20 shadow-lg"
            >
               <ChevronRight size={24} />
            </button>

            {/* Close Button */}
            <button 
               onClick={() => setIsVisible(false)}
               className="absolute top-4 right-4 text-slate-300 hover:text-slate-900 transition-colors"
            >
               <X size={16} />
            </button>
          </div>

          {/* Glowing Aura */}
          <div className={`absolute -inset-1 rounded-[2.5rem] ${crowdStyle.bg} opacity-[0.03] blur-xl pointer-events-none`} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default FestivalBanner;
