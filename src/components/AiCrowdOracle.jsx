import React, { useState, useEffect } from 'react';
import { X, Loader2, Activity, Zap, Info, Calendar, Clock, BarChart3, TrendingUp, Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CrowdForecaster = ({ open, onClose, hubName, liveStats }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeHub, setActiveHub] = useState(hubName);
  const [searchQuery, setSearchQuery] = useState('');

  const triggerSearch = () => {
    if (searchQuery.trim()) {
      setData(null);
      setActiveHub(searchQuery);
      setSearchQuery('');
    }
  };

  useEffect(() => {
    if (hubName) setActiveHub(hubName);
  }, [hubName]);

  useEffect(() => {
    if (open && activeHub) {
      fetchPrediction();
    }
  }, [open, activeHub]);

  const fetchPrediction = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/crowd-prediction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub, liveStats: liveStats })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Prediction fetch failed:', err);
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
        className="max-w-2xl w-full bg-[#fdfaf6] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-indigo-100 flex items-center justify-between bg-[#fffcf9]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Activity size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Crowd Forecast</h2>
                <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest italic">Crowd Density for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             {/* UNIVERSAL SEARCH IN HEADER */}
             <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                <Search size={14} className="text-indigo-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Temple..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-indigo-300 uppercase tracking-tighter w-24 sm:w-32"
                />
                <button onClick={triggerSearch} className="text-indigo-600 hover:scale-110 transition-transform">
                   <ArrowRight size={14} />
                </button>
             </div>

             <button onClick={onClose} className="p-2 rounded-xl hover:bg-indigo-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
              <p className="text-xs font-black text-indigo-300 uppercase tracking-[0.3em]">Loading Crowd Density Data...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 relative z-10">
              {/* GOLDEN HOUR CARD */}
              <div className="grid grid-cols-2 gap-6">
                 <div className="bg-indigo-600 p-6 rounded-[2rem] text-white shadow-xl">
                    <div className="flex items-center gap-2 mb-4 opacity-80">
                       <TrendingUp size={16} />
                       <span className="text-[10px] font-black uppercase tracking-widest">Golden Window</span>
                    </div>
                    <div className="text-3xl font-black tracking-tighter mb-2">{data.golden_hour}</div>
                    <p className="text-xs opacity-70">Suggested visit window for minimum wait.</p>
                 </div>
                 <div className="bg-white border-2 border-indigo-100 p-6 rounded-[2rem] shadow-sm flex flex-col justify-center">
                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Crowd Density Score</div>
                    <div className="flex items-end gap-2">
                       <span className="text-5xl font-black text-slate-900">{data.density_score}</span>
                       <span className="text-sm font-bold text-slate-400 mb-2">/100</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full mt-4 overflow-hidden">
                       <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${data.density_score}%` }}
                          className={`h-full ${data.density_score > 70 ? 'bg-rose-500' : data.density_score > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                       />
                    </div>
                 </div>
              </div>

              {/* DENSITY GRAPH */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm">
                 <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                       <BarChart3 size={20} className="text-indigo-600" />
                       <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">24-Hour Density Forecast</h4>
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">BASED ON HISTORICAL TRENDS</div>
                 </div>
                 
                 <div className="flex items-end justify-between h-40 gap-2 mb-6">
                    {data.graph_data.map((point, i) => (
                       <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                          <div className="w-full relative">
                             <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: `${point.density}%` }}
                                className={`w-full rounded-t-lg transition-colors ${point.density > 70 ? 'bg-rose-400 group-hover:bg-rose-500' : 'bg-indigo-400 group-hover:bg-indigo-500'}`}
                             />
                          </div>
                          <span className="text-[9px] font-black text-slate-400 uppercase">{point.time}</span>
                       </div>
                    ))}
                 </div>
              </div>

              {/* ORACLE PREDICTION */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Zap size={18} />
                 </div>
                 <div>
                    <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">AI Prediction</div>
                    <p className="text-sm text-slate-900 font-bold leading-relaxed">{data.prediction}</p>
                    <p className="text-xs text-indigo-500 mt-2 font-black uppercase tracking-widest">Pro-Tip: {data.pro_tip}</p>
                 </div>
              </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-indigo-50 text-center border-t border-indigo-100">
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">Powered by Darshnam AI</p>
        </div>
      </motion.div>
    </div>
  );
};

export default CrowdForecaster;
