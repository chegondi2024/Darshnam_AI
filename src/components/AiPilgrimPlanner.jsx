import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Utensils, Info, CheckCircle, ArrowRight, Loader2, Star, Backpack, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiPilgrimPlanner = ({ open, onClose, planData }) => {
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && planData) {
      generateItinerary();
    }
  }, [open, planData]);

  const generateItinerary = async () => {
    setLoading(true);
    setError(null);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/generate-itinerary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData)
      });
      const result = await response.json();
      if (result.ok) {
        setItinerary(result.data);
      } else {
        throw new Error(result.error || 'The pilgrimage plan is currently unavailable');
      }
    } catch (err) {
      console.error('Itinerary generation failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (name) => {
    switch (name) {
      case 'MapPin': return <MapPin size={18} />;
      case 'Clock': return <Clock size={18} />;
      case 'Utensils': return <Utensils size={18} />;
      default: return <Star size={18} />;
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="max-w-3xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-[#fffcf9]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center text-white shadow-lg">
              <Calendar size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Trip Timeline</h2>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest italic">Personalized Guide for {planData?.hub || 'your journey'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-orange-50 text-slate-400 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 sacred-scrollbar">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <div className="relative w-16 h-16">
                 <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
                 <Star className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-400 animate-pulse" size={20} />
              </div>
              <p className="text-sm font-black text-orange-300 uppercase tracking-[0.2em]">Planning your journey...</p>
            </div>
          ) : error ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4 text-rose-500">
               <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center">
                  <Info size={32} />
               </div>
               <p className="text-sm font-black uppercase tracking-widest">{error}</p>
               <button onClick={generateItinerary} className="text-xs font-black text-orange-600 underline uppercase tracking-widest">Retry</button>
            </div>
          ) : itinerary ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              
              {/* TIMELINE */}
              <div className="relative space-y-6">
                <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-100" />
                {itinerary.itinerary.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="relative flex gap-6"
                  >
                    <div className="z-10 w-12 h-12 rounded-2xl bg-white border-2 border-slate-50 flex items-center justify-center text-orange-500 shadow-sm ring-4 ring-white">
                      {getIcon(item.icon)}
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full uppercase tracking-widest">{item.time}</span>
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{item.activity}</h4>
                      </div>
                      <p className="text-xs text-slate-500 font-bold leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* TIPS & ESSENTIALS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100/50">
                  <div className="flex items-center gap-2 mb-4 text-indigo-900">
                    <Star size={18} />
                    <h4 className="text-xs font-black uppercase tracking-widest">Travel Pro-Tips</h4>
                  </div>
                  <ul className="space-y-2">
                    {itinerary.pro_tips.map((tip, i) => (
                      <li key={i} className="flex gap-2 text-[11px] font-bold text-indigo-700 leading-tight">
                        <span className="text-indigo-300">•</span> {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100/50">
                  <div className="flex items-center gap-2 mb-4 text-emerald-900">
                    <Backpack size={18} />
                    <h4 className="text-xs font-black uppercase tracking-widest">Essential Items</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {itinerary.essential_items.map((item, i) => (
                      <span key={i} className="px-3 py-1 bg-white border border-emerald-100 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-tight shadow-sm">{item}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 text-center">
                 <button onClick={onClose} className="px-12 py-5 rounded-2xl bg-orange-500 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-500/20 hover:bg-orange-600 active:scale-95 transition-all">
                    I am Prepared <CheckCircle size={20} className="inline ml-2" />
                 </button>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* FOOTER */}
        <div className="p-6 bg-slate-50 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Optimized for {planData?.pilgrims_count || 1} Pilgrim Group</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiPilgrimPlanner;
