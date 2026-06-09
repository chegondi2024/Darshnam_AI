import React, { useState, useEffect } from 'react';
import { X, Sparkles, Send, Mic, Calendar, Users, MapPin, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiSmartForm = ({ open, onClose, sectorId, onConfirm }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const handleExtract = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/smart-fill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input, sector: sectorId })
      });
      const result = await response.json();
      if (result.ok) {
        setFormData(result.data);
      }
    } catch (err) {
      console.error('Extraction failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition not supported');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="max-w-2xl w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
              <Sparkles size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">AI Smart Fill</h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Simplifying Pilgrimage for Everyone</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 sacred-scrollbar">
          {!formData ? (
            <div className="space-y-6">
              <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100/50">
                <h3 className="text-sm font-black text-indigo-900 mb-2 uppercase tracking-wide">Tell AI your plan</h3>
                <p className="text-xs text-indigo-600 font-bold mb-4 italic">Example: "I want to visit Tirupati with my family of 4 on July 10th for special darshan."</p>
                <div className="relative">
                  <textarea 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Describe your pilgrimage journey here..."
                    className="w-full h-32 bg-white border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none shadow-sm"
                  />
                  <button 
                    onClick={handleVoice}
                    className={`absolute bottom-4 right-4 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white'}`}
                  >
                    <Mic size={18} />
                  </button>
                </div>
              </div>

              <button 
                onClick={handleExtract}
                disabled={loading || !input.trim()}
                className="w-full py-5 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                {loading ? 'Analyzing your request...' : 'Fill My Form Now'}
              </button>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-emerald-900">Success! Form Extracted</h3>
                  <p className="text-xs text-emerald-600 font-bold uppercase">Please review your pre-filled details below</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <MapPin size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Pilgrimage Hub</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 uppercase tracking-tighter">{formData.hub || sectorId}</div>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Users size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Pilgrim Count</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 uppercase tracking-tighter">{formData.pilgrims_count || 1} People</div>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Calendar size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Travel Date</span>
                  </div>
                  <div className="text-lg font-black text-slate-900 uppercase tracking-tighter">{formData.travel_date || 'TBD'}</div>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <CheckCircle size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Services</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(formData.services || ['darshan']).map(s => (
                      <span key={s} className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-[10px] font-black uppercase">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              {formData.special_requests && (
                <div className="p-5 bg-amber-50 border border-amber-100 rounded-2xl">
                  <div className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Special Requests</div>
                  <p className="text-sm text-amber-900 font-bold italic">"{formData.special_requests}"</p>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-4">
                 <button 
                  onClick={() => onConfirm(formData)}
                  className="w-full py-5 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3"
                 >
                  Confirm & Proceed to Booking <ArrowRight size={20} />
                </button>
                <button 
                  onClick={() => setFormData(null)}
                  className="w-full py-4 rounded-2xl bg-white border border-slate-200 text-slate-500 font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all"
                >
                  Start Over
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-6 bg-slate-50 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Powered by Darshnam AI Neural Extraction</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiSmartForm;
