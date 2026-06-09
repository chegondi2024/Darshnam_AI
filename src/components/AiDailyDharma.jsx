import React, { useState, useEffect } from 'react';
import { X, Loader2, Sun, Moon, Sparkles, Volume2, Info, Calendar, Clock, Heart, Zap, Music, Star, Search, Play, Pause, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AiDailyDharma = ({ open, onClose, hubName }) => {
  const [panchangam, setPanchangam] = useState(null);
  const [stotram, setStotram] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('panchangam'); // 'panchangam' | 'stotram'
  const [activeHub, setActiveHub] = useState(hubName || 'Tirupati');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [audioSrc, setAudioSrc] = useState(''); // Start empty to prevent race conditions
  const [isCheckingDB, setIsCheckingDB] = useState(true);
  const audioRef = React.useRef(null);
  const fileInputRef = React.useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // 1. Create local preview URL
      const url = URL.createObjectURL(file);
      setAudioSrc(url);
      setAudioError(false);
      setIsPlaying(false);

      // 2. Persist to IndexedDB for "Next Time" (Save it permanently)
      try {
        const db = await openDB();
        const transaction = db.transaction(['sacred_audio'], 'readwrite');
        const store = transaction.objectStore('sacred_audio');
        const dbKey = `custom_audio_${activeHub.toLowerCase()}`;
        await new Promise((resolve, reject) => {
           const request = store.put(file, dbKey);
           request.onsuccess = () => resolve();
           request.onerror = () => reject(request.error);
        });
        console.log(`Sacred audio saved for ${activeHub} to local database.`);
      } catch (err) {
        console.error("Failed to save audio to database:", err);
      }
    }
  };

  // Helper: Open/Initialize IndexedDB
  const openDB = () => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('DarshanSacredCache', 1);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('sacred_audio')) {
           db.createObjectStore('sacred_audio');
        }
      };
      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = (e) => reject(e.target.error);
    });
  };

  // Helper: Default audio mapping — uses EXACT filenames from public/audio/
  const getDefaultAudio = (hub) => {
    const hubLower = (hub || '').toLowerCase();
    if (hubLower.includes('vijayawada') || hubLower.includes('madurai')) return '/audio/Lalitha Sahasranamam.mp3';
    return '/audio/Venkateswara Suprabhatam.mp3';
  };

  // Helper: Load from IndexedDB
  const loadPersistedAudio = async (hub) => {
    setIsCheckingDB(true);
    const defaultAudio = getDefaultAudio(hub);
    try {
      const db = await openDB();
      const transaction = db.transaction(['sacred_audio'], 'readonly');
      const store = transaction.objectStore('sacred_audio');
      const dbKey = `custom_audio_${hub.toLowerCase()}`;
      const request = store.get(dbKey);
      
      return new Promise((resolve) => {
        request.onsuccess = () => {
          if (request.result) {
            const url = URL.createObjectURL(request.result);
            setAudioSrc(url);
            setAudioError(false);
            console.log(`Personalized sacred audio restored for ${hub}.`);
          } else {
            setAudioSrc(defaultAudio); // Load default if DB is empty
          }
          setIsCheckingDB(false);
          resolve();
        };
        request.onerror = () => {
          setAudioSrc(defaultAudio);
          setIsCheckingDB(false);
          resolve();
        };
      });
    } catch (err) {
      console.warn("No persisted audio found.");
      setAudioSrc(defaultAudio);
      setIsCheckingDB(false);
    }
  };


  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
           console.error('[Sacred Audio] Playback failed:', err);
           if (!isCheckingDB) {
             setAudioError(true);
             setIsPlaying(false);
           }
        });
    }
  };

  const handleAudioError = () => {
    if (!audioSrc) return;
    // If the current src already failed, mark error
    console.warn('[Sacred Audio] Load error for:', audioSrc);
    setAudioError(true);
  };

  // Stop audio when modal closes
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  // 🎙️ SIRI / CHATBOT REMOTE PLAY \u2014 listens for the global darshan:play-audio event
  // so voice commands like "వేంకటేశ్వర సుప్రభాతం వినిపించు" immediately start the
  // audio that is already loaded in Sacred Memory for this hub.
  useEffect(() => {
    const handleRemotePlay = () => {
      if (!audioRef.current || isCheckingDB) return;
      if (isPlaying) return; // Already playing, don't restart
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.warn('[Siri Remote Play] Audio play failed:', err));
    };
    window.addEventListener('darshan:play-audio', handleRemotePlay);
    return () => window.removeEventListener('darshan:play-audio', handleRemotePlay);
  }, [isPlaying, isCheckingDB]);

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
      loadPersistedAudio(activeHub);
      fetchAllDailyData();
    }
  }, [open, activeHub]);

  const fetchAllDailyData = async () => {
    setLoading(true);
    try {
      const base = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
      
      const [pRes, sRes] = await Promise.all([
        fetch(`${base}/api/ai/panchangam`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: activeHub }) }),
        fetch(`${base}/api/ai/stotram-advisor`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: activeHub }) })
      ]);

      const pData = await pRes.json();
      const sData = await sRes.json();

      if (pData.ok) setPanchangam(pData.data);
      if (sData.ok) {
        let finalStotram = sData.data;
        
        // CLIENT-SIDE ENHANCEMENT: National Hub-Specific Intelligence Grid
        const hubLower = activeHub.toLowerCase();
        
        if (hubLower.includes('tirupati') || hubLower.includes('tirumala')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Lord Venkateswara',
              recommended_stotram: 'Venkateswara Suprabhatam',
              meaning: 'Waking up the lord of the seven hills to bestow grace upon the world.',
              lyrics_snippet: 'Kausalya supraja Rama purva sandhya pravartate'
           };
        } else if (hubLower.includes('vijayawada')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Goddess Kanaka Durga',
              recommended_stotram: 'Lalitha Sahasranamam',
              meaning: 'The thousand names of the Divine Mother, radiating supreme grace.',
              lyrics_snippet: 'Sree-maataa sree-mahaa-raajnee sree-mat-sinhaasaneshwaree'
           };
        } else if (hubLower.includes('puri')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Lord Jagannath',
              recommended_stotram: 'Jagannath Ashtakam',
              meaning: 'The eight verses praising the Lord of the Universe.',
              lyrics_snippet: 'Kadācit kālindī-tata-vipina-sangīta-taralo'
           };
        } else if (hubLower.includes('kedarnath') || hubLower.includes('kashi') || hubLower.includes('varanasi') || hubLower.includes('srisailam')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Lord Shiva',
              recommended_stotram: 'Shiva Tandava Stotram',
              meaning: 'The powerful hymn describing the cosmic dance of Shiva.',
              lyrics_snippet: 'Jata tavee galat jala pravaha pavita sthale'
           };
        } else if (hubLower.includes('sabarimala')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Lord Ayyappa',
              recommended_stotram: 'Harivarasanam',
              meaning: 'The sacred lullaby sung to the Lord of Sabarimala.',
              lyrics_snippet: 'Harivarasanam viswamohanam haridadhiswaram'
           };
        } else if (hubLower.includes('shirdi')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Sai Baba',
              recommended_stotram: 'Sai Baba Aarti',
              meaning: 'The morning prayers offered to the Saint of Shirdi.',
              lyrics_snippet: 'Aarti Sai Baba. Saukhyadatara Jiva.'
           };
        } else if (hubLower.includes('simhachalam') || hubLower.includes('annavaram')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Lord Narasimha',
              recommended_stotram: 'Narasimha Kavacham',
              meaning: 'The protective armor of the Half-Lion avatar of Vishnu.',
              lyrics_snippet: 'Nrsimha-kavacam vaksye prahladenoditam pura'
           };
        } else if (hubLower.includes('madurai')) {
           finalStotram = {
              ...finalStotram,
              deity: 'Goddess Meenakshi',
              recommended_stotram: 'Meenakshi Pancharatnam',
              meaning: 'The five jewels of praise for the Queen of Madurai.',
              lyrics_snippet: 'Matangee madhu-shaalinee madhumatee'
           };
        }

        setStotram(finalStotram);
      }
    } catch (err) {
      console.error('Daily fetch failed:', err);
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
        className="max-w-4xl w-full bg-[#fdfaf6] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border-[12px] border-white"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-orange-100 flex items-center justify-between bg-[#fffcf9]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-200">
              <Sun size={24} className="animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Daily Dharma Oracle</h2>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-widest italic">Sacred Calendar for {activeHub}</p>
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
             <button onClick={onClose} className="p-2 rounded-xl hover:bg-orange-50 text-slate-400 transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex bg-orange-50/50 p-2 border-b border-orange-100">
          <button 
            onClick={() => setActiveTab('panchangam')}
            className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all ${activeTab === 'panchangam' ? 'bg-white text-amber-600 shadow-md font-black' : 'text-slate-400 font-bold hover:text-slate-600'}`}
          >
            <Calendar size={18} /> PANCHANGAM
          </button>
          <button 
            onClick={() => setActiveTab('stotram')}
            className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all ${activeTab === 'stotram' ? 'bg-white text-amber-600 shadow-md font-black' : 'text-slate-400 font-bold hover:text-slate-600'}`}
          >
            <Music size={18} /> STOTRAMS
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10 sacred-scrollbar relative">
          {loading ? (
            <div className="h-96 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
              <p className="text-xs font-black text-amber-300 uppercase tracking-[0.3em]">Calculating Cosmic Alignments...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === 'panchangam' && panchangam && (
                <motion.div 
                  key="panchangam"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-10"
                >
                  {/* HERO PUNCH */}
                  <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-[2rem] text-white shadow-xl">
                    <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Today's Spiritual Quality</div>
                    <h3 className="text-3xl font-black tracking-tighter mb-4">{panchangam.spiritual_significance}</h3>
                    <div className="flex flex-wrap gap-4">
                       <span className="px-4 py-2 bg-white/20 rounded-full text-xs font-black uppercase tracking-widest">{panchangam.tithi}</span>
                       <span className="px-4 py-2 bg-white/20 rounded-full text-xs font-black uppercase tracking-widest">{panchangam.nakshatra}</span>
                    </div>
                  </div>

                  {/* GRID INFO */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="bg-white border border-amber-100 rounded-[2rem] p-8 shadow-sm">
                        <h4 className="flex items-center gap-3 text-emerald-600 font-black uppercase tracking-widest text-sm mb-6">
                           <Clock size={18} /> Auspicious Windows
                        </h4>
                        <div className="space-y-4">
                           {Object.entries(panchangam.auspicious_timings).map(([k, v]) => (
                              <div key={k} className="flex justify-between items-center border-b border-slate-50 pb-2">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{k.replace('_', ' ')}</span>
                                 <span className="text-sm font-black text-slate-900">{v}</span>
                              </div>
                           ))}
                        </div>
                     </div>

                     <div className="bg-white border border-rose-100 rounded-[2rem] p-8 shadow-sm">
                        <h4 className="flex items-center gap-3 text-rose-600 font-black uppercase tracking-widest text-sm mb-6">
                           <Zap size={18} /> Caution Windows
                        </h4>
                        <div className="space-y-4">
                           {Object.entries(panchangam.caution_timings).map(([k, v]) => (
                              <div key={k} className="flex justify-between items-center border-b border-slate-50 pb-2">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{k.replace('_', ' ')}</span>
                                 <span className="text-sm font-black text-rose-900">{v}</span>
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'stotram' && stotram && (
                <motion.div 
                  key="stotram"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-white border border-amber-100 rounded-[3rem] overflow-hidden shadow-xl">
                    <div className="bg-amber-500 p-10 text-white text-center">
                       <Music size={40} className="mx-auto mb-4 opacity-40" />
                       <div className="text-[10px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Recommended for {stotram.deity}</div>
                       <h3 className="text-4xl font-black tracking-tighter">{stotram.recommended_stotram}</h3>
                    </div>
                    <div className="p-10 space-y-6">
                       <div>
                          <h4 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">Divine Significance</h4>
                          <p className="text-lg font-bold text-slate-900 leading-relaxed font-serif">"{stotram.meaning}"</p>
                       </div>
                       
                       <div className="bg-slate-50 p-6 rounded-2xl italic text-slate-600 text-sm leading-relaxed border-l-4 border-amber-500">
                          {stotram.lyrics_snippet}...
                       </div>

                        <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                           <audio 
                              ref={audioRef}
                              src={audioSrc}
                              onEnded={() => setIsPlaying(false)}
                              onError={handleAudioError}
                           />
                           <button 
                             onClick={(e) => {
                               e.preventDefault();
                               e.stopPropagation();
                               togglePlayback();
                             }}
                             className={`flex items-center gap-4 group transition-all cursor-pointer relative z-[100] active:scale-95 ${isPlaying ? 'scale-105' : 'hover:translate-x-1'}`}
                           >
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-inner transition-all ${audioError ? 'bg-rose-100 text-rose-600' : isPlaying ? 'bg-orange-600 text-white animate-pulse' : 'bg-orange-100 text-orange-600 group-hover:bg-orange-200'}`}>
                                 {audioError ? <Zap size={24} /> : isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                              </div>
                               <p className="text-xs font-black text-orange-700 uppercase tracking-widest group-hover:text-orange-900 transition-colors">
                                 {isCheckingDB ? 'Searching Sacred Memory...' : audioError ? 'Please Upload Sacred Audio' : isPlaying ? `Now Playing ${stotram.recommended_stotram}...` : `Listen to ${stotram.recommended_stotram}`}
                               </p>
                           </button>

                           <div className="h-8 w-px bg-orange-100 hidden sm:block" />

                           <button 
                             onClick={() => fileInputRef.current?.click()}
                             className={`flex items-center gap-2 px-4 py-2 bg-white border border-orange-200 rounded-xl text-[10px] font-black text-orange-600 uppercase tracking-widest hover:bg-orange-50 transition-all shadow-sm active:scale-95 ${audioError ? 'animate-pulse ring-2 ring-orange-400/50 shadow-lg' : ''}`}
                           >
                             <Upload size={14} />
                             Use Your Own MP3
                           </button>
                           <input 
                             type="file" 
                             ref={fileInputRef}
                             onChange={handleFileUpload}
                             accept="audio/*"
                             className="hidden"
                           />
                        </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        <div className="p-6 bg-orange-50 text-center border-t border-orange-100">
          <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em]">Guided by Sacred Neural Dharma Engine</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AiDailyDharma;
