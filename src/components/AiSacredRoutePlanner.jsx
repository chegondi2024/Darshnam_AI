import React, { useState, useEffect } from 'react';
import { X, Loader2, Map, Navigation, Banknote, Calendar, Clock, ArrowRight, Zap, Info, Compass, Star, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiSacredRoutePlanner = ({ open, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeHub, setActiveHub] = useState('Tirupati');
  const [searchQuery, setSearchQuery] = useState('');

  const triggerSearch = () => {
    if (searchQuery.trim()) {
      setActiveHub(searchQuery);
      setSearchQuery('');
    }
  };

  const [form, setForm] = useState({
    duration: '2 Days',
    budget: '8000',
    temples: '',
    startPoint: 'Hyderabad'
  });

  const generateRoute = async () => {
    if (!form.temples) return;
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/route-planner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration: form.duration,
          budget: form.budget,
          temples: form.temples.split(',').map(t => t.trim()),
          startPoint: form.startPoint
        })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Route planner failed:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-4xl w-full bg-[#f6fcfd] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-cyan-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600 flex items-center justify-center text-white shadow-lg shadow-cyan-200">
              <Compass size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Sacred Route Architect</h2>
              <p className="text-xs font-bold text-cyan-600 uppercase tracking-widest italic">Budget & Time Optimized AI for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-cyan-50 border border-cyan-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-cyan-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-cyan-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-cyan-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {!data && !loading ? (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto space-y-8 py-10">
                <div className="text-center space-y-2">
                   <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Plan Your Mission</h3>
                   <p className="text-sm text-slate-500 font-bold">Tell the AI your budget and desired shrines.</p>
                </div>

                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination Temples (Comma Separated)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Tirupati, Srisailam, Vijayawada"
                        className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-cyan-500 transition-all font-bold text-slate-900"
                        value={form.temples}
                        onChange={e => setForm({...form, temples: e.target.value})}
                      />
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Duration</label>
                         <input 
                           type="text" 
                           className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-cyan-500 transition-all font-bold text-slate-900"
                           value={form.duration}
                           onChange={e => setForm({...form, duration: e.target.value})}
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Budget (₹)</label>
                         <input 
                           type="number" 
                           className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-cyan-500 transition-all font-bold text-slate-900"
                           value={form.budget}
                           onChange={e => setForm({...form, budget: e.target.value})}
                         />
                      </div>
                   </div>

                   <button 
                    onClick={generateRoute}
                    disabled={!form.temples}
                    className="w-full py-5 rounded-[2rem] bg-cyan-600 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-cyan-500/20 hover:bg-cyan-700 active:scale-95 transition-all disabled:opacity-50"
                   >
                      Generate Optimized Route <ArrowRight size={20} className="inline ml-2" />
                   </button>
                </div>
             </motion.div>
          ) : loading ? (
            <div className="h-96 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
              <p className="text-xs font-black text-cyan-300 uppercase tracking-[0.3em]">Architecting Optimized Route...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
               {/* ROUTE HEADER */}
               <div className="bg-gradient-to-br from-cyan-600 to-blue-700 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
                  <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Divine Itinerary</div>
                  <h3 className="text-3xl font-black tracking-tighter mb-4">{data.route_title}</h3>
                  <div className="flex gap-4">
                     <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">Total Distance: {data.total_distance}</span>
                     <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">{data.travel_mode_suggestion}</span>
                  </div>
               </div>

               {/* OPTIMIZED SEQUENCE */}
               <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar">
                  {data.optimized_sequence.map((t, i) => (
                     <React.Fragment key={i}>
                        <div className="px-5 py-3 bg-white border border-cyan-100 rounded-2xl text-[10px] font-black text-cyan-600 uppercase tracking-widest whitespace-nowrap shadow-sm">
                           {t}
                        </div>
                        {i < data.optimized_sequence.length - 1 && <ArrowRight size={16} className="text-slate-300 shrink-0" />}
                     </React.Fragment>
                  ))}
               </div>

               {/* DAILY PLAN */}
               <div className="space-y-6">
                  {data.itinerary.map((day, i) => (
                     <div key={i} className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                           <Calendar size={100} />
                        </div>
                        <div className="flex justify-between items-start mb-4">
                           <div className="px-4 py-1 bg-cyan-50 text-cyan-600 rounded-full text-[10px] font-black uppercase tracking-widest">Day {day.day}</div>
                           <div className="text-lg font-black text-slate-900">₹{day.estimated_cost}</div>
                        </div>
                        <p className="text-lg font-bold text-slate-900 leading-relaxed mb-4">{day.plan}</p>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <MapPin size={12} className="text-cyan-500" /> Accommodation: {day.accommodation}
                        </div>
                     </div>
                  ))}
               </div>

               {/* BUDGET ANALYSIS */}
               <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-6 flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-600 text-white flex items-center justify-center shrink-0">
                     <Banknote size={18} />
                  </div>
                  <div>
                     <div className="text-[10px] font-black text-cyan-600 uppercase tracking-widest mb-1">Budget Analysis</div>
                     <p className="text-sm text-slate-900 font-bold">{data.budget_analysis}</p>
                     <p className="text-xs text-cyan-500 mt-2 font-black uppercase tracking-widest">Pro-Tip: {data.pro_tip}</p>
                  </div>
               </div>

               <button 
                onClick={() => setData(null)}
                className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-cyan-600 transition-colors"
               >
                  Reset & Create New Plan
               </button>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-cyan-50 text-center border-t border-cyan-100">
          <p className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.4em]">Optimized by Sacred Route Intelligence Engine</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiSacredRoutePlanner;
