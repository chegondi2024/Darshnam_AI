import React, { useState, useEffect } from 'react';
import { X, Loader2, Banknote, TrendingDown, Zap, User, Users, Info, ArrowRight, ShieldCheck, Heart, Search, PieChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiExpensePlanner = ({ open, onClose, hubName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeHub, setActiveHub] = useState(hubName);
  const [form, setForm] = useState({
    duration: '2 Days',
    budget: '15000',
    pilgrimsCount: '4',
    startPoint: 'Hyderabad'
  });

  const [searchQuery, setSearchQuery] = useState('');

  const triggerSearch = () => {
    if (searchQuery.trim()) {
      setActiveHub(searchQuery);
      setSearchQuery('');
    }
  };

  useEffect(() => {
    if (hubName) setActiveHub(hubName);
  }, [hubName]);

  const generatePlan = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/expense-planner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, hub: activeHub })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Expense planner failed:', err);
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
        className="max-w-4xl w-full bg-[#fdfdfc] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-emerald-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
              <Banknote size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Financial Sanctum</h2>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest italic">Sacred Expense Planner for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-emerald-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-emerald-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-emerald-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {!data && !loading ? (
             <div className="max-w-lg mx-auto space-y-8 py-10">
                <div className="text-center space-y-2">
                   <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Budget Your Journey</h3>
                   <p className="text-sm text-slate-500 font-bold italic text-emerald-600">Plan wisely to serve the divine with peace.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Pilgrims</label>
                      <input 
                        type="number" 
                        className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-emerald-500 transition-all font-bold text-slate-900"
                        value={form.pilgrimsCount}
                        onChange={e => setForm({...form, pilgrimsCount: e.target.value})}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Budget (₹)</label>
                      <input 
                        type="number" 
                        className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-emerald-500 transition-all font-bold text-slate-900"
                        value={form.budget}
                        onChange={e => setForm({...form, budget: e.target.value})}
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Point & Duration</label>
                   <div className="flex gap-4">
                      <input 
                        type="text" 
                        placeholder="e.g. Hyderabad"
                        className="flex-1 bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-emerald-500 transition-all font-bold text-slate-900"
                        value={form.startPoint}
                        onChange={e => setForm({...form, startPoint: e.target.value})}
                      />
                      <input 
                        type="text" 
                        placeholder="e.g. 2 Days"
                        className="w-32 bg-white border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-emerald-500 transition-all font-bold text-slate-900"
                        value={form.duration}
                        onChange={e => setForm({...form, duration: e.target.value})}
                      />
                   </div>
                </div>

                <button 
                  onClick={generatePlan}
                  className="w-full py-5 rounded-[2rem] bg-emerald-600 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 active:scale-95 transition-all"
                >
                   Calculate Divine Budget <ArrowRight size={20} className="inline ml-2" />
                </button>
             </div>
          ) : loading ? (
             <div className="h-96 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                <p className="text-xs font-black text-emerald-300 uppercase tracking-[0.3em]">Auditing Sacred Finances...</p>
             </div>
          ) : data ? (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                {/* STRATEGY CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {Object.entries(data.strategies).map(([key, val]) => (
                      <div key={key} className="bg-white border-2 border-slate-50 rounded-[2.5rem] p-6 hover:border-emerald-200 transition-all group relative overflow-hidden">
                         <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-full opacity-10 group-hover:scale-150 transition-transform ${key === 'cheapest' ? 'bg-emerald-500' : key === 'fastest' ? 'bg-blue-500' : 'bg-amber-500'}`} />
                         <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{key.replace('_', ' ')}</div>
                         <div className="text-2xl font-black text-slate-900 mb-2">₹{val.total}</div>
                         <p className="text-[11px] font-bold text-slate-500 leading-tight mb-4">{val.plan}</p>
                         <div className="flex items-center gap-1.5 text-[9px] font-black text-emerald-600 uppercase">
                            <ShieldCheck size={12} /> {val.pros}
                         </div>
                      </div>
                   ))}
                </div>

                {/* COST BREAKDOWN */}
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
                   <div className="flex items-center gap-3 mb-8">
                      <PieChart size={24} className="text-emerald-400" />
                      <h4 className="text-sm font-black uppercase tracking-[0.3em]">Estimated Breakdown</h4>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                      {Object.entries(data.cost_breakdown).map(([k, v]) => (
                         <div key={k} className="space-y-1">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{k}</div>
                            <div className="text-lg font-black tracking-tighter text-emerald-400">₹{v}</div>
                         </div>
                      ))}
                   </div>
                   <div className="mt-8 pt-8 border-t border-white/10 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                         <Zap size={20} />
                      </div>
                      <p className="text-sm font-bold italic opacity-80">"{data.smart_saving_tip}"</p>
                   </div>
                </div>

                <button 
                  onClick={() => setData(null)}
                  className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-emerald-600 transition-colors"
                >
                   Reset & Recalculate
                </button>
             </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-emerald-50 text-center border-t border-emerald-100">
          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.4em]">Optimized by Financial Sanctum Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiExpensePlanner;
