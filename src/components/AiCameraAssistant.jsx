import React, { useState, useEffect } from 'react';
import { X, Loader2, Camera, Star, Info, Zap, Image, Sparkles, Instagram, Search, MapPin, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiCameraAssistant = ({ open, onClose, hubName, onOpenPhotoStudio }) => {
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
      fetchSpots();
    }
  }, [open, activeHub]);

  const fetchSpots = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: `You are the "Sacred Photographer AI". Suggest the best camera/photo spots for ${activeHub}. 
          Focus on: Cinematic views, crowd-free angles, and lighting tips.
          Return ONLY JSON:
          {
            "best_spots": [
               { "name": "Spot Name", "view": "What it captures", "best_time": "Time for best lighting", "technique": "Photography tip" }
            ],
            "crowd_removal_tip": "How to get a clean shot even with crowds",
            "frame_style": "Suggested devotional filter/frame style",
            "pro_tip": "One secret angle for ${activeHub}"
          }`
        })
      });
      const result = await response.json();
      if (result.ok) {
        const content = result.data.choices[0].message.content;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        setData(JSON.parse(jsonMatch ? jsonMatch[0] : content));
      }
    } catch (err) {
      console.error('Camera Assistant failed:', err);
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
        className="max-w-2xl w-full bg-[#fdfefd] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-purple-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-200">
              <Camera size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Divine Frames</h2>
              <p className="text-xs font-bold text-purple-600 uppercase tracking-widest italic">Sacred Camera Assistant for {activeHub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-xl px-3 py-1.5 transition-all">
                <Search size={14} className="text-purple-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && triggerSearch()}
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-purple-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-purple-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
              <p className="text-xs font-black text-purple-300 uppercase tracking-[0.3em]">Scouting Scenic Spots...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
               {/* SPOTS */}
               <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2">Recommended Camera Spots</h4>
                  <div className="grid grid-cols-1 gap-4">
                     {data.best_spots.map((spot, i) => (
                        <div key={i} className="bg-white border-2 border-purple-50 rounded-[2rem] p-6 hover:border-purple-200 transition-all flex gap-6">
                           <div className="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 shrink-0">
                              <Image size={32} />
                           </div>
                           <div className="space-y-1 flex-1">
                              <div className="flex items-center justify-between">
                                  <h5 className="text-sm font-black text-slate-900 uppercase tracking-tighter">{spot.name}</h5>
                                  <div className="text-[9px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2 py-0.5 rounded-full">{spot.best_time}</div>
                              </div>
                              <p className="text-[11px] font-bold text-slate-500 italic leading-relaxed">"{spot.view}"</p>
                              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-50">
                                 <Sparkles size={12} className="text-amber-500" />
                                 <span className="text-[10px] font-black text-slate-700 uppercase">{spot.technique}</span>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* AI TIPS */}
               <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-xl space-y-8">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                        <Instagram size={24} />
                     </div>
                     <div>
                        <div className="text-[9px] font-black uppercase tracking-[0.4em] text-purple-400">Divine Post-Processing</div>
                        <div className="text-sm font-bold">{data.frame_style} Frame Recommended</div>
                     </div>
                  </div>

                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <Star size={16} className="text-amber-400" />
                        <p className="text-xs font-medium opacity-80 italic">"Crowd removal tip: ${data.crowd_removal_tip}"</p>
                     </div>
                     <div className="flex items-center gap-3">
                        <Zap size={16} className="text-purple-400" />
                        <p className="text-xs font-black uppercase tracking-tighter">Secret Angle: {data.pro_tip}</p>
                     </div>
                  </div>

                  <button 
                     onClick={onOpenPhotoStudio}
                     className="w-full py-4 bg-purple-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-purple-700 transition-colors shadow-lg shadow-purple-900/40"
                  >
                     <Share2 size={14} /> Open Photo Studio
                  </button>
               </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-purple-50 text-center border-t border-purple-100">
          <p className="text-[10px] font-black text-purple-400 uppercase tracking-[0.4em]">Enhanced by Divine Frame Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiCameraAssistant;
