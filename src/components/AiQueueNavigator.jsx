import React, { useState, useEffect } from 'react';
import { X, Loader2, Map as MapIcon, Compass, Info, Zap, Droplets, User, LogOut, Navigation, Search, MapPin, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiQueueNavigator = ({ open, onClose, hubName }) => {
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
      fetchMap();
    }
  }, [open, activeHub]);

  const fetchMap = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      const response = await fetch(`${base}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          skipLocal: true,
          prompt: `You are the "Sacred Flow Guide". Provide a detailed indoor/outdoor movement layout for ${activeHub}. 
          Focus on: Main Queue Path, Water Points (Jala), Toilets, Prasadam Counters, and Exit Paths.
          Return ONLY JSON:
          {
            "overview": "Summary of campus layout",
            "queue_path": "Step-by-step description of the queue flow",
            "waypoints": [
               { "type": "Water/Toilet/Exit/Prasadam", "location": "Exact spot", "distance_from_entry": "meters" }
            ],
            "crowd_hotspots": ["Area A", "Area B"],
            "insider_shortcut": "Advice on moving faster between sections"
          }`
        })
      });
      const result = await response.json();
      if (result.ok) {
        // Normalize response content across AI providers (OpenAI, Gemini, Groq, SambaNova)
        let content = '';
        try {
          if (result.provider === 'gemini' && result.data && result.data.candidates) {
            content = result.data.candidates[0]?.content?.parts?.[0]?.text || '';
          } else if (result.provider === 'openai' && result.data && result.data.choices) {
            content = result.data.choices[0]?.message?.content || result.data.choices[0]?.text || '';
          } else if (result.provider === 'groq' && result.data && result.data.choices) {
            content = result.data.choices[0]?.message?.content || result.data.choices[0]?.text || '';
          } else if (result.provider === 'sambanova' && result.data && result.data.choices) {
            content = result.data.choices[0]?.message?.content || result.data.choices[0]?.text || '';
          } else if (typeof result.data === 'string') {
            content = result.data;
          } else if (result.data && result.data.answer) {
            content = result.data.answer;
          } else {
            content = JSON.stringify(result.data || result);
          }

          const jsonMatch = (content && content.match) ? content.match(/\{[\s\S]*\}/) : null;
          let parsed = null;
          if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
          else if (typeof content === 'string' && content.trim().startsWith('{')) parsed = JSON.parse(content);
          if (parsed) {
            // Normalize to expected shape and provide safe defaults
            const normalized = {
              overview: parsed.overview || parsed.summary || parsed.description || '',
              queue_path: parsed.queue_path || parsed.queue || parsed.path || '',
              waypoints: Array.isArray(parsed.waypoints) ? parsed.waypoints : (Array.isArray(parsed.points) ? parsed.points : []),
              crowd_hotspots: Array.isArray(parsed.crowd_hotspots) ? parsed.crowd_hotspots : (Array.isArray(parsed.hotspots) ? parsed.hotspots : []),
              insider_shortcut: parsed.insider_shortcut || parsed.tip || parsed.insider || ''
            };
            setData(normalized);
          }
        } catch (e) {
          console.error('Failed to parse AI response for Queue Navigator:', e, result);
        }
      }
    } catch (err) {
      console.error('Queue Navigator failed:', err);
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
        className="max-w-3xl w-full bg-[#fcfdfd] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-blue-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Navigation size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Queue Navigator</h2>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest italic">Sacred Flow Map for {activeHub}</p>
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
                  placeholder="Switch Hub..."
                  className="bg-transparent outline-none text-[10px] font-black text-slate-900 placeholder:text-blue-300 uppercase tracking-tighter w-24"
                />
             </div>
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-blue-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <p className="text-xs font-black text-blue-300 uppercase tracking-[0.3em]">Mapping Sacred Campus...</p>
            </div>
          ) : data ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
               {/* OVERVIEW */}
               <div className="bg-white border-2 border-blue-50 p-8 rounded-[2rem] shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -translate-y-16 translate-x-16 opacity-50" />
                  <div className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2">Campus Overview</div>
                  <p className="text-sm font-bold text-slate-600 leading-relaxed italic">"{data.overview}"</p>
               </div>

               {/* QUEUE FLOW */}
               <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] ml-2 flex items-center gap-2">
                     <Compass size={14} className="text-blue-500" /> Main Queue Flow
                  </h4>
                  <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
                     <p className="text-sm font-medium opacity-80 leading-relaxed border-l-4 border-blue-500 pl-6">{data.queue_path}</p>
                  </div>
               </div>

               {/* WAYPOINTS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(data.waypoints || []).map((point, i) => (
                     <div 
                        key={i} 
                        onClick={() => {
                           window.dispatchEvent(new CustomEvent('darshan:ask-map', { 
                              detail: `Navigate to ${point.type} at ${point.location} in ${activeHub}` 
                           }));
                           onClose();
                        }}
                        className="bg-white border-2 border-slate-50 rounded-2xl p-6 flex items-center gap-4 hover:border-blue-200 transition-all cursor-pointer group hover:shadow-md"
                     >
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                           {point.type.includes('Water') ? <Droplets size={18} /> : 
                            point.type.includes('Prasadam') ? <Coffee size={18} /> : 
                            point.type.includes('Exit') ? <LogOut size={18} /> : <MapPin size={18} />}
                        </div>
                        <div>
                           <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{point.type}</div>
                           <div className="text-xs font-black text-slate-900 uppercase tracking-tighter">{point.location}</div>
                           <div className="text-[9px] font-bold text-slate-400 italic">{point.distance_from_entry} from entry</div>
                        </div>
                     </div>
                  ))}
               </div>

               {/* INSIDER TIP */}
               <div className="bg-amber-50 border-2 border-amber-100 p-6 rounded-2xl flex items-center gap-4">
                  <Zap size={24} className="text-amber-500 shrink-0" />
                  <p className="text-[11px] font-black text-amber-900 uppercase tracking-tight">{data.insider_shortcut}</p>
               </div>
            </motion.div>
          ) : null}
        </div>

        <div className="p-6 bg-blue-50 text-center border-t border-blue-100">
          <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Guided by Sacred Flow Intelligence</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiQueueNavigator;
