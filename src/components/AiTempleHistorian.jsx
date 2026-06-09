import React, { useState, useEffect } from 'react';
import { X, Book, Sparkles, Mic, Volume2, Globe, ArrowRight, Loader2, Scroll, Heart, Sun, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakIndian, stopSpeech } from '../services/indianVoiceService';

const AiTempleHistorian = ({ open, onClose, hubName }) => {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState('English');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHub, setActiveHub] = useState(hubName);
  const [error, setError] = useState(null);
  const prevHubRef = React.useRef(hubName);

  // Sync with prop ONLY when the external prop actually changes
  useEffect(() => {
    if (hubName && hubName !== prevHubRef.current) {
      setActiveHub(hubName);
      prevHubRef.current = hubName;
    }
  }, [hubName]);

  useEffect(() => {
    if (open && activeHub) {
      fetchHistory();
    }
  }, [open, activeHub, lang]);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/temple-history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hub: activeHub, lang: lang })
      });
      
      if (!response.ok) throw new Error('Unable to connect to history service');
      
      const result = await response.json();
      if (result.ok) {
        setHistory(result.data);
      } else {
        throw new Error(result.error || 'Temple history is currently unavailable');
      }
    } catch (err) {
      console.error('History fetch failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const triggerSearch = () => {
    if (searchQuery.trim()) {
      setHistory(null);
      setActiveHub(searchQuery);
      setSearchQuery('');
    }
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      triggerSearch();
    }
  };

  // ── INDIAN VOICE TOGGLE ────────────────────────────────────────────────────
  // Maps UI lang selector to BCP-47 locale and uses indianVoiceService
  const toggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
    } else if (history) {
      const locale =
        lang === 'Telugu' ? 'te-IN' :
        lang === 'Hindi'  ? 'hi-IN' : 'en-IN';
      speakIndian(history.history, {
        lang:    locale,
        onEnd:   () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
      setIsSpeaking(true);
    }
  };
  // ──────────────────────────────────────────────────────────────────────────

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="max-w-3xl w-full bg-[#fdfaf6] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-orange-100 flex items-center justify-between bg-[#fffcf9]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <Scroll size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Sthala Purana</h2>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-widest italic">History of {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             {/* SEARCH BAR IN HEADER - VISIBLE ON ALL SCREENS */}
             <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-orange-500/20 transition-all">
                <Search size={14} className="text-orange-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearch}
                  placeholder="Switch Temple..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-orange-300 uppercase tracking-tighter w-24 sm:w-32"
                />
                <button onClick={triggerSearch} className="text-orange-600 hover:scale-110 transition-transform">
                   <ArrowRight size={14} />
                </button>
             </div>

             <div className="flex bg-orange-50 p-1 rounded-xl border border-orange-100">
                {['English', 'Hindi', 'Telugu'].map(l => (
                   <button 
                    key={l}
                    onClick={() => setLang(l)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${lang === l ? 'bg-orange-600 text-white shadow-sm' : 'text-orange-400 hover:text-orange-600'}`}
                   >
                     {l}
                   </button>
                ))}
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-orange-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-10 sacred-scrollbar relative">
          <Sun className="absolute -top-10 -right-10 text-orange-50/50" size={200} />
          
          {/* REMOVED DUPLICATE MOBILE SEARCH BAR TO KEEP HEADER CLEAN */}
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
              <p className="text-xs font-black text-orange-300 uppercase tracking-[0.3em]">Loading Temple History...</p>
            </div>
          ) : error ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4 text-rose-500">
               <p className="text-sm font-black uppercase tracking-widest">{error}</p>
               <button onClick={fetchHistory} className="text-xs font-black text-orange-600 underline">Retry</button>
            </div>
          ) : history ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 relative z-10">
              <div className="text-center space-y-4">
                 <div className="inline-block px-4 py-1 bg-orange-100 text-orange-600 rounded-full text-[10px] font-black uppercase tracking-widest">Temple History Assistant</div>
                 <h3 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">{history.title}</h3>
              </div>

              <div className="relative">
                 <div className="absolute -left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-200 to-transparent rounded-full" />
                 <p className="text-lg font-serif italic text-slate-800 leading-relaxed text-justify first-letter:text-5xl first-letter:font-black first-letter:text-orange-600 first-letter:mr-3 first-letter:float-left">
                   {history.history}
                 </p>
              </div>

              <div className="flex items-center justify-between pt-8 border-t border-orange-100">
                 <button 
                  onClick={toggleSpeech}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${isSpeaking ? 'bg-rose-500 text-white animate-pulse' : 'bg-orange-600 text-white hover:bg-orange-700 shadow-xl shadow-orange-500/20'}`}
                 >
                   {isSpeaking ? <X size={20} /> : <Volume2 size={20} />}
                   {isSpeaking ? 'Stop Audio' : 'Listen to Audio'}
                 </button>

                 <div className="flex items-center gap-2 text-orange-300">
                    <Heart size={16} fill="currentColor" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Divine Heritage</span>
                 </div>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* FOOTER */}
        <div className="p-6 bg-orange-50 text-center border-t border-orange-100">
          <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em]">Powered by Darshnam AI History Assistant</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiTempleHistorian;
