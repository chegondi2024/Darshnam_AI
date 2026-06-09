import React, { useState, useEffect } from 'react';
import { X, Loader2, Utensils, Heart, Info, Sparkles, Sun, Volume2, Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiBhogAdvisor = ({ open, onClose, hubName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState('English');
  const [activeHub, setActiveHub] = useState(hubName);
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

  useEffect(() => {
    if (open && activeHub) {
      fetchBhogData();
    }
  }, [open, activeHub, lang]);

  const fetchBhogData = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/bhog-advisor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub, lang: lang })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Bhog fetch failed:', err);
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
        <div className="p-8 border-b border-orange-100 flex items-center justify-between bg-[#fffcf9]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <Utensils size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Bhog-Prasad Advisor</h2>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest italic">Sacred Offerings of {activeHub}</p>
            </div>
          </div>
        <div className="flex items-center gap-2">
             {/* UNIVERSAL SEARCH IN HEADER */}
             <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-orange-500/20 transition-all">
                <Search size={14} className="text-orange-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Temple..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-orange-300 uppercase tracking-tighter w-24 sm:w-32"
                />
                <button onClick={triggerSearch} className="text-orange-600 hover:scale-110 transition-transform">
                   <ArrowRight size={14} />
                </button>
             </div>
             
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-orange-50 text-slate-400 transition-colors">
            <X size={24} />
          </button>
        </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          <Sun className="absolute -top-10 -right-10 text-orange-50/50 animate-spin-slow" size={200} />
          
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
              <p className="text-xs font-black text-orange-300 uppercase tracking-[0.3em]">Consulting Sacred Kitchens...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 relative z-10">
              {/* MAIN PRASADAM BANNER */}
              <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-20">
                    <Sparkles size={60} />
                 </div>
                 <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Divine Signature</div>
                 <h3 className="text-4xl font-black tracking-tighter mb-4">{data.main_prasadam}</h3>
                 <p className="text-sm opacity-90 italic leading-relaxed font-serif">"{data.history}"</p>
              </div>

              {/* SACRED MENU */}
              <div className="space-y-4">
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Sacred Offerings List</h4>
                 {data.offerings.map((off, i) => (
                    <div key={i} className="bg-white border border-orange-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow group">
                       <div className="flex justify-between items-start mb-2">
                          <span className="text-lg font-black text-slate-900 group-hover:text-orange-600 transition-colors">{off.item}</span>
                          <span className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-[9px] font-black uppercase">{off.availability}</span>
                       </div>
                       <p className="text-sm text-slate-500">{off.significance}</p>
                    </div>
                 ))}
              </div>

              {/* SACRED TIP */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Info size={18} />
                 </div>
                 <div>
                    <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Ritual Tip</div>
                    <p className="text-sm text-amber-900 font-bold">{data.sacred_tip}</p>
                 </div>
              </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-orange-50 text-center border-t border-orange-100">
          <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em]">Guided by Sacred Annapurna Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiBhogAdvisor;
