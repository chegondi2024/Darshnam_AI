import React, { useState, useEffect } from 'react';
import { X, Loader2, ShieldAlert, ShieldCheck, Info, Zap, Phone, AlertTriangle, Search, MapPin, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiSafetyShield = ({ open, onClose, hubName }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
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
      fetchShield();
    }
  }, [open, activeHub]);

  const fetchShield = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/safety-shield`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub })
      });
      const result = await response.json();
      if (result.ok) {
        setData(result.data);
      }
    } catch (err) {
      console.error('Shield fetch failed:', err);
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
        className="max-w-2xl w-full bg-[#fffcfc] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-rose-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center text-white shadow-lg shadow-rose-200">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Pilgrim Safety Shield</h2>
              <p className="text-xs font-bold text-rose-600 uppercase tracking-widest italic">Scam Detection for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-rose-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-rose-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-rose-500 animate-spin" />
              <p className="text-xs font-black text-rose-300 uppercase tracking-[0.3em]">Analyzing Local Threats...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
               {/* THREAT LEVEL */}
               <div className={`p-8 rounded-[2rem] text-white shadow-xl flex items-center justify-between ${data.threat_level === 'High' ? 'bg-rose-600' : data.threat_level === 'Medium' ? 'bg-orange-500' : 'bg-emerald-600'}`}>
                  <div>
                     <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-1 opacity-80">Current Threat Level</div>
                     <h3 className="text-4xl font-black tracking-tighter">{data.threat_level}</h3>
                  </div>
                  <AlertTriangle size={48} className="opacity-20" />
               </div>

               {/* KNOWN SCAMS */}
               <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Known Local Scams</h4>
                  <div className="space-y-4">
                     {data.known_scams.map((scam, i) => (
                        <div key={i} className="bg-white border-2 border-rose-50 rounded-2xl p-6 hover:border-rose-200 transition-all group">
                           <div className="flex items-center gap-3 mb-2">
                              <div className="w-2 h-2 rounded-full bg-rose-500 group-hover:scale-150 transition-transform" />
                              <h5 className="text-sm font-black text-slate-900 uppercase tracking-tight">{scam.scam}</h5>
                           </div>
                           <p className="text-xs text-slate-500 font-bold mb-4 leading-relaxed">{scam.description}</p>
                           <div className="bg-emerald-50 p-3 rounded-xl flex items-center gap-2">
                              <ShieldCheck size={14} className="text-emerald-600" />
                              <span className="text-[10px] font-black text-emerald-700 uppercase">{scam.prevention}</span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* OFFICIAL SERVICES */}
               <div className="bg-slate-900 p-8 rounded-[2rem] text-white space-y-4">
                  <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.4em]">Official Protocol</h4>
                  <div className="space-y-2">
                     {data.official_services.map((serv, i) => (
                        <div key={i} className="flex items-center gap-3 text-xs font-bold opacity-80">
                           <CheckCircle size={14} className="text-emerald-500" /> {serv}
                        </div>
                     ))}
                  </div>
                  <div className="pt-4 border-t border-white/10 flex items-center gap-4">
                     <div className="flex-1">
                        <div className="text-[8px] font-black uppercase tracking-widest opacity-40">Safe Haven</div>
                        <div className="text-xs font-bold italic">{data.safe_haven}</div>
                     </div>
                     <button className="px-4 py-2 bg-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Phone size={12} /> Emergency
                     </button>
                  </div>
               </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-rose-50 text-center border-t border-rose-100">
          <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.4em]">Protected by Dharma Protector Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiSafetyShield;
