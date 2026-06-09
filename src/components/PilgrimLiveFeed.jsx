import React, { useState, useEffect } from 'react';
import { Activity, Bell, Info, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FEED_MESSAGES = [
  { icon: <Activity size={14} className="text-emerald-400" />, text: 'Locker #4 at Tirupati PAC just freed up 12 slots.' },
  { icon: <Bell size={14} className="text-amber-400" />, text: 'Sahasranamam starting in 5 mins at Vijayawada Durga Temple.' },
  { icon: <ShieldAlert size={14} className="text-rose-400" />, text: 'Heavy rain detected at Sabarimala - Darshan queues moving 15% slower.' },
  { icon: <Info size={14} className="text-indigo-400" />, text: 'Free Annadanam meals now being served at Srisailam.' },
  { icon: <Activity size={14} className="text-emerald-400" />, text: 'Current Vaikuntam queue wait time decreased by 30 mins.' },
  { icon: <Bell size={14} className="text-amber-400" />, text: 'Special entry darshan tickets for tomorrow released.' }
];

export default function PilgrimLiveFeed() {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % FEED_MESSAGES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none w-full max-w-md px-4 hidden md:block">
      <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 shadow-2xl rounded-full py-2 px-3 overflow-hidden flex items-center gap-3 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" />
        
        <div className="bg-indigo-500/20 rounded-full p-1.5 shrink-0 flex items-center justify-center relative z-10 border border-indigo-500/30">
          <Activity size={14} className="text-indigo-300 animate-pulse" />
        </div>
        
        <div className="flex-1 relative h-5 overflow-hidden z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute inset-0 flex items-center gap-2"
            >
              <span className="shrink-0">{FEED_MESSAGES[currentIndex].icon}</span>
              <p className="text-[11px] font-bold tracking-wide text-slate-200 truncate pr-2 font-outfit uppercase">
                {FEED_MESSAGES[currentIndex].text}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
