import React, { useState } from 'react';
import { X, Heart, Sparkles, PenTool, Share2, Download, Loader2, Music, Sun, Cloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiSacredMemories = ({ open, onClose, hubName }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [memory, setMemory] = useState(null);
  const [currentLang, setCurrentLang] = useState('English');

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/generate-memory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience: input, hub: hubName })
      });
      const result = await response.json();
      if (result.ok) {
        setMemory(result.data);
      }
    } catch (err) {
      console.error('Memory generation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    // In a real app, we would save to a DB or generate an image
    alert('Your Sacred Memory has been saved to your Spiritual Passport! 🙏');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: memory.title,
          text: memory.memory,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      alert('Sharing is not supported on this browser. You can copy the text manually!');
    }
  };

  const handleTranslate = async (lang) => {
    if (lang === currentLang) return;
    setTranslating(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/translate-memory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: memory.memory, targetLang: lang })
      });
      const result = await response.json();
      if (result.ok) {
        setMemory({ ...memory, memory: result.data.translatedText });
        setCurrentLang(lang);
      }
    } catch (err) {
      console.error('Translation failed:', err);
    } finally {
      setTranslating(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="max-w-xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-rose-50 to-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-lg">
              <Heart size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Sacred Memories</h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Preserve your spiritual journey</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 sacred-scrollbar">
          {!memory ? (
            <div className="space-y-6">
              <div className="bg-rose-50/50 p-6 rounded-[2rem] border border-rose-100/50 text-center">
                <PenTool className="mx-auto text-rose-400 mb-4" size={32} />
                <h3 className="text-sm font-black text-rose-900 mb-2 uppercase tracking-wide">Write your heart out</h3>
                <p className="text-xs text-rose-600 font-bold mb-6">Describe how you felt during your visit, and AI will transform it into a sacred reflection.</p>
                <textarea 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="e.g., The morning aarti at the temple was so peaceful, I felt a deep sense of calm..."
                  className="w-full h-32 bg-white border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-900 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all resize-none shadow-sm"
                />
              </div>

              <button 
                onClick={handleGenerate}
                disabled={loading || !input.trim()}
                className="w-full py-5 rounded-2xl bg-rose-500 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-rose-500/20 hover:bg-rose-600 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                {loading ? 'Creating your memory...' : 'Generate Sacred Memory'}
              </button>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="relative p-10 rounded-[3rem] bg-gradient-to-br from-indigo-50 via-white to-rose-50 border border-slate-100 shadow-inner overflow-hidden">
                {/* Decorative Elements */}
                <Sun className="absolute -top-4 -right-4 text-yellow-100" size={120} />
                <Cloud className="absolute -bottom-4 -left-4 text-blue-50" size={100} />
                
                <div className="relative z-10 text-center space-y-6">
                  <div className="flex justify-center gap-2 mb-2">
                    {['English', 'Hindi', 'Telugu'].map(lang => (
                      <button 
                        key={lang}
                        onClick={() => handleTranslate(lang)}
                        disabled={translating}
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all ${currentLang === lang ? 'bg-rose-500 text-white shadow-md' : 'bg-white/80 text-slate-500 hover:bg-white'}`}
                      >
                        {translating && currentLang !== lang ? '...' : lang}
                      </button>
                    ))}
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">{memory.title}</h3>
                  <div className="w-12 h-1 bg-rose-200 mx-auto rounded-full" />
                  <p className="text-sm font-serif italic text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {memory.memory}
                  </p>
                  <div className="pt-6 flex items-center justify-center gap-2 text-rose-400">
                    <Music size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest italic">Om Shanti Shanti Shanti</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <div className="flex gap-3">
                   <button 
                    onClick={handleSave}
                    className="flex-1 py-4 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                   >
                     <Download size={18} /> Save
                   </button>
                   <button 
                    onClick={handleShare}
                    className="flex-1 py-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 font-black uppercase tracking-widest hover:bg-rose-100 transition-all flex items-center justify-center gap-2"
                   >
                     <Share2 size={18} /> Share
                   </button>
                </div>
                <button 
                  onClick={() => setMemory(null)}
                  className="w-full py-4 rounded-2xl bg-white border border-slate-200 text-slate-400 font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all"
                >
                  Create New
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-6 bg-slate-50 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Hand-crafted by Sacred Poet AI</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiSacredMemories;
