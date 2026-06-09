import React, { useState, useEffect } from 'react';
import { X, Loader2, Sparkles, Heart, Info, Zap, Scroll, User, Search, MapPin, CheckCircle, Flower } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiSevaAdvisor = ({ open, onClose, hubName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeHub, setActiveHub] = useState(hubName);
  const [intent, setIntent] = useState('');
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

  const fetchAdvice = async () => {
    if (!intent.trim()) return;
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/seva-advisor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub, intent })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Seva Advisor failed:', err);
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
        className="max-w-3xl w-full bg-[#fdfdfc] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-amber-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-lg shadow-amber-200">
              <Flower size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Ritual Advisor</h2>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-widest italic">Personalized Seva Matching for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-amber-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-amber-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-amber-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {!data && !loading ? (
             <div className="max-w-lg mx-auto space-y-8 py-10">
                <div className="text-center space-y-2">
                   <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Seva Ritual Advisor</h3>
                   <p className="text-sm text-slate-500 font-bold italic text-amber-600">Enter your intention or purpose for visiting.</p>
                </div>

                <div className="space-y-4">
                   <textarea 
                     className="w-full bg-white border-2 border-amber-50 rounded-[2rem] p-6 outline-none focus:border-amber-500 transition-all font-bold text-slate-900 min-h-[150px] placeholder:text-slate-300"
                     placeholder="e.g. Seeking health for my parents, or career growth, or general peace of mind..."
                     value={intent}
                     onChange={e => setIntent(e.target.value)}
                   />
                   <div className="flex flex-wrap gap-2">
                      {['Health', 'Wealth', 'Family', 'Peace', 'Education'].map(tag => (
                         <button 
                           key={tag}
                           onClick={() => setIntent(tag)}
                           className="px-4 py-2 rounded-full bg-amber-50 text-[10px] font-black text-amber-600 uppercase tracking-widest hover:bg-amber-100 transition-colors"
                         >
                            #{tag}
                         </button>
                      ))}
                   </div>
                </div>

                <button 
                  onClick={fetchAdvice}
                  className="w-full py-5 rounded-[2rem] bg-amber-600 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-amber-500/20 hover:bg-amber-700 active:scale-95 transition-all"
                >
                   Find Sevas <Sparkles size={20} className="inline ml-2" />
                </button>
             </div>
          ) : loading ? (
             <div className="h-96 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                <p className="text-xs font-black text-amber-300 uppercase tracking-[0.3em]">Finding Recommended Sevas...</p>
             </div>
          ) : data ? (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                {/* ADVISOR RECOMMENDATION */}
                <div className="bg-amber-50 p-8 rounded-[2.5rem] border-2 border-amber-100 text-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-24 h-24 bg-white/50 rounded-full -translate-x-12 -translate-y-12" />
                   <Heart size={32} className="text-rose-400 mx-auto mb-4" />
                   <p className="text-lg font-bold text-amber-900 italic">"{data.divine_advice}"</p>
                </div>

                {/* SEVAS */}
                <div className="space-y-4">
                   <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Recommended Rituals</h4>
                   <div className="space-y-4">
                      {data.recommended_sevas.map((seva, i) => (
                         <div key={i} className="bg-white border-2 border-slate-50 rounded-[2.5rem] p-8 hover:border-amber-200 transition-all group">
                            <div className="flex items-center justify-between mb-4">
                               <div className="flex items-center gap-3">
                                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                                  <h5 className="text-lg font-black text-slate-900 uppercase tracking-tight">{seva.seva}</h5>
                               </div>
                               <div className="text-xs font-black text-emerald-600">{seva.approx_cost}</div>
                            </div>
                            <p className="text-xs text-slate-500 font-bold mb-6 leading-relaxed italic">"{seva.significance}"</p>
                            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                               <div className="flex items-center gap-2">
                                  <Zap size={14} className="text-amber-500" />
                                  <span className="text-[10px] font-black text-slate-700 uppercase">{seva.benefit}</span>
                               </div>
                               <div className="flex items-center gap-2">
                                  <Scroll size={14} className="text-blue-500" />
                                  <span className="text-[10px] font-black text-slate-700 uppercase">{seva.timing}</span>
                               </div>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

                {/* MANTRA */}
                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-center text-white space-y-4 shadow-2xl">
                   <div className="text-[9px] font-black text-amber-400 uppercase tracking-[0.5em]">Recommended Chant / Mantra</div>
                   <h3 className="text-2xl font-black tracking-widest">{data.special_mantra}</h3>
                   <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest italic">Recite with purity 108 times</p>
                </div>

                <button 
                  onClick={() => setData(null)}
                  className="w-full py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-amber-600 transition-colors"
                >
                   Ask Another Intention
                </button>
             </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-amber-50 text-center border-t border-amber-100">
          <p className="text-[10px] font-black text-amber-400 uppercase tracking-[0.4em]">Guided by Ritual Assistant</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiSevaAdvisor;
