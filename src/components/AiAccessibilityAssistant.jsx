import React, { useState, useEffect } from 'react';
import { X, Loader2, Accessibility, Info, Shield, MapPin, Heart, ChevronRight, Speaker, Volume2, User, Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiAccessibilityAssistant = ({ open, onClose, hubName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState('Elderly'); // 'Elderly' | 'Wheelchair' | 'Pregnant'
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
      fetchGuide();
    }
  }, [open, activeHub, userType]);

  const fetchGuide = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/accessibility-guide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub, userType: userType })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Guide fetch failed:', err);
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
        className="max-w-2xl w-full bg-[#f8fbff] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-blue-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Accessibility size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Darshan Sahayak</h2>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest italic">Accessibility AI for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-blue-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Temple..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-blue-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-blue-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        {/* USER TYPE SELECTOR */}
        <div className="flex bg-blue-50/50 p-2 border-b border-blue-100">
           {['Elderly', 'Wheelchair', 'Pregnant'].map(type => (
              <button 
                key={type}
                onClick={() => setUserType(type)}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${userType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                 {type}
              </button>
           ))}
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <p className="text-xs font-black text-blue-300 uppercase tracking-[0.3em]">Mapping Accessibility Paths...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* ACCESSIBILITY BANNER */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                 <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Divine Assistance Level</div>
                 <div className="flex items-end gap-3 mb-4">
                    <span className="text-5xl font-black tracking-tighter">{data.accessibility_score}</span>
                    <span className="text-sm font-bold opacity-60 mb-2">/100 SCORE</span>
                 </div>
                 <div className="flex items-center gap-2 text-sm font-bold bg-white/20 px-4 py-2 rounded-xl w-fit">
                    <MapPin size={16} /> Best Gate: {data.best_gate}
                 </div>
              </div>

              {/* VOICE INSTRUCTION */}
              <div className="bg-white border-2 border-blue-500 p-6 rounded-2xl flex items-center gap-4 shadow-sm relative">
                 <div className="absolute -top-3 left-6 px-3 py-1 bg-blue-600 text-white text-[8px] font-black uppercase tracking-widest rounded-full">Voice Assistant</div>
                 <Volume2 className="text-blue-600 animate-pulse" size={24} />
                 <p className="text-sm font-black text-slate-900 italic">"{data.voice_instruction}"</p>
              </div>

              {/* FACILITIES GRID */}
              <div className="space-y-4">
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Verified Facilities</h4>
                 <div className="grid grid-cols-1 gap-3">
                    {data.key_facilities.map((fac, i) => (
                       <div key={i} className="bg-white border border-blue-100 rounded-2xl p-4 flex justify-between items-center group hover:border-blue-300 transition-all">
                          <div>
                             <div className="text-sm font-black text-slate-900">{fac.facility}</div>
                             <div className="text-[10px] font-bold text-slate-400 uppercase">{fac.location}</div>
                          </div>
                          <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black uppercase">{fac.status}</span>
                       </div>
                    ))}
                 </div>
              </div>

              {/* PRO TIP */}
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 flex gap-4">
                 <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Heart size={18} />
                 </div>
                 <div>
                    <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Sahayak Tip</div>
                    <p className="text-sm text-slate-900 font-bold leading-relaxed">{data.elderly_pro_tip}</p>
                 </div>
              </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-blue-50 text-center border-t border-blue-100">
          <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Guided by Darshan Sahayak Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiAccessibilityAssistant;
