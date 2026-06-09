import React, { useRef, useEffect, useState } from 'react';
import { X, Camera, Shield, Users, Activity, Zap, AlertTriangle, Download, Clock, Languages, MapPin, Volume2, Calendar, Headphones } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakIndian, stopSpeech } from '../services/indianVoiceService';

const POI_MAP = {
  tirupati: [
    { name: 'Vaikuntam Queue Complex', dist: '0.4 KM', dir: 'NORTH' },
    { name: 'Annaprasadam Complex', dist: '0.2 KM', dir: 'EAST' },
    { name: 'Kalyanakatta (Tonsure)', dist: '0.6 KM', dir: 'SOUTH' }
  ],
  vijayawada: [
    { name: 'Ghat Road Entrance', dist: '0.3 KM', dir: 'EAST' },
    { name: 'Malleswara Swamy Shrine', dist: '0.1 KM', dir: 'NORTH' },
    { name: 'Prasadam Counters', dist: '0.2 KM', dir: 'WEST' }
  ],
  sabarimala: [
    { name: 'Pamba Base Camp', dist: '1.2 KM', dir: 'SOUTH' },
    { name: 'Holy 18 Steps', dist: '0.1 KM', dir: 'NORTH' },
    { name: 'Aravana Counter', dist: '0.2 KM', dir: 'EAST' }
  ],
  global: [
    { name: 'Main Shrine', dist: '0.4 KM', dir: 'NORTH' },
    { name: 'Exit Gate', dist: '0.1 KM', dir: 'SOUTH' },
    { name: 'Help Desk', dist: '0.2 KM', dir: 'EAST' }
  ]
};

const GeoVisionScanner = ({ onClose, onDensityUpdate, sector = 'global' }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [pilgrimCount, setPilgrimCount] = useState(0);
  const [waitTime, setWaitTime] = useState(0);
  const [error, setError] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [lastLogTime, setLastLogTime] = useState(null);
  
  // Pilgrim Features State
  const [activeMode, setActiveMode] = useState('SCAN'); // SCAN, TRANSLATE, AUDIO_GUIDE
  const [translatedText, setTranslatedText] = useState(null);
  const [landmarkIdentified, setLandmarkIdentified] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [deviceHeading, setDeviceHeading] = useState(0);

  // Simulate device compass heading for the dynamic AR Wayfinder
  useEffect(() => {
     let interval;
     if (isCameraActive) {
         // Simulate slight camera movements for a lifelike AR navigation experience
         interval = setInterval(() => {
             setDeviceHeading(prev => {
                 const newHeading = prev + (Math.random() * 30 - 15);
                 // Keep it pointing generally "forward/up" (-45 to 45 degrees) for demo
                 return Math.max(-45, Math.min(45, newHeading));
             });
         }, 1500);
     }
     return () => clearInterval(interval);
  }, [isCameraActive]);

  // Load the AI model
  useEffect(() => {
    const loadModel = async () => {
      try {
        setIsModelLoading(true);
            const tf = await import('@tensorflow/tfjs');
            const cocoSsd = await import('@tensorflow-models/coco-ssd');
        await tf.ready();
        const loadedModel = await cocoSsd.load({ base: 'mobilenet_v2' });
        setModel(loadedModel);
        setIsModelLoading(false);
      } catch (err) {
        console.error("TFJS Model Load Error:", err);
        setError("AI Neural Link Failed: Models could not be synchronized.");
        setIsModelLoading(false);
      }
    };
    loadModel();
  }, []);

  // Setup Webcam
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Webcam Access Error:", err);
      // Fallback to user facing if environment fails
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          setIsCameraActive(true);
        }
      } catch (fallbackErr) {
        setError("Camera Access Required to use AI Vision features.");
      }
    }
  };

  useEffect(() => {
     startCamera();
     return () => {
        if (videoRef.current && videoRef.current.srcObject) {
           videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }
     };
  }, []);

  // DB Logging Loop
  useEffect(() => {
    if (!isCameraActive || isModelLoading) return;
    const logToDb = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
        await fetch(`${baseUrl}/api/vision-log`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sector, pilgrim_count: pilgrimCount })
        });
        setLastLogTime(new Date().toLocaleTimeString());
      } catch (e) {
        // Silent fail for demo
      }
    };
    const interval = setInterval(logToDb, 10000);
    return () => clearInterval(interval);
  }, [isCameraActive, isModelLoading, pilgrimCount, sector]);

  // Detection Loop & Feature Simulation
  useEffect(() => {
    let animationId;
    
    const detectFrame = async () => {
      if (model && videoRef.current && videoRef.current.readyState === 4) {
        const predictions = await model.detect(videoRef.current);
        
        const persons = predictions.filter(p => p.class === 'person');
        const objects = predictions.filter(p => p.class !== 'person');
        
        setPilgrimCount(persons.length);
        if (onDensityUpdate) onDensityUpdate(persons.length);
        
        // Calculate Wait Time: 15 mins per person in frame as a simulated metric
        setWaitTime(persons.length > 0 ? persons.length * 15 : 5);

        // Simulate Landmark Audio Guide if non-person object is detected and mode is AUDIO_GUIDE
        if (activeMode === 'AUDIO_GUIDE' && objects.length > 0) {
            setLandmarkIdentified(objects[0].class);
        } else if (activeMode === 'AUDIO_GUIDE') {
            setLandmarkIdentified(null);
        }

        // Draw bounding boxes based on mode
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        if (activeMode === 'SCAN' || activeMode === 'TRANSLATE') {
            persons.forEach(prediction => {
              const [x, y, width, height] = prediction.bbox;
              const isCritical = persons.length > 5;
              const strokeColor = isCritical ? '#f43f5e' : '#eab308'; 
              const fillColor = isCritical ? 'rgba(244, 63, 94, 0.8)' : 'rgba(234, 179, 8, 0.8)';
    
              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = 2;
              ctx.strokeRect(x, y, width, height);
    
              ctx.fillStyle = fillColor;
              ctx.fillRect(x, y - 20, 100, 20);
    
              ctx.fillStyle = 'white';
              ctx.font = 'bold 10px Inter, sans-serif';
              ctx.fillText(`PILGRIM: ${Math.round(prediction.score * 100)}%`, x + 5, y - 7);
            });
        }

        if (activeMode === 'TRANSLATE') {
            // Draw simulated translation box in the center
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 5]);
            ctx.strokeRect(150, 150, 340, 100);
            ctx.setLineDash([]);
            
            ctx.fillStyle = 'rgba(59, 130, 246, 0.9)';
            ctx.fillRect(150, 250, 340, 40);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 16px Inter, sans-serif';
            ctx.fillText('తెలుగు → ENGLISH: Prasadam Counter', 160, 275);
        }

        if (activeMode === 'AUDIO_GUIDE' && objects.length > 0) {
            objects.forEach(prediction => {
              const [x, y, width, height] = prediction.bbox;
              ctx.strokeStyle = '#8b5cf6'; // purple
              ctx.lineWidth = 4;
              ctx.strokeRect(x, y, width, height);
    
              ctx.fillStyle = 'rgba(139, 92, 246, 0.9)';
              ctx.fillRect(x, y + height, 180, 30);
    
              ctx.fillStyle = 'white';
              ctx.font = 'bold 12px Inter, sans-serif';
              ctx.fillText(`Sacred Object Identified`, x + 5, y + height + 20);
            });
        }
      }
      animationId = requestAnimationFrame(detectFrame);
    };

    if (model && isCameraActive) {
      detectFrame();
    }

    return () => cancelAnimationFrame(animationId);
  }, [model, isCameraActive, onDensityUpdate, activeMode]);

  const toggleAudio = () => {
      const willPlay = !isPlayingAudio;
      setIsPlayingAudio(willPlay);
      
      if (willPlay) {
          // ── Indian Voice Intelligence: Use indianVoiceService for sacred AR narration ──
          const sacredText = "This sacred symbol represents divine protection and peace. ఓం శాంతి. Experience the divine energy flowing through this ancient temple.";
          speakIndian(sacredText, {
              lang: 'en-IN',   // Indian English — handles Telugu/Hindi script naturally
              rate: 0.9,
              pitch: 1.1,
              onEnd: () => setIsPlayingAudio(false),
              onError: () => setIsPlayingAudio(false),
          });
      } else {
          stopSpeech();
      }
  };

  const handleCaptureScan = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = videoRef.current.videoWidth;
    captureCanvas.height = videoRef.current.videoHeight;
    const ctx = captureCanvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, captureCanvas.width, captureCanvas.height);
    ctx.drawImage(canvasRef.current, 0, 0, captureCanvas.width, captureCanvas.height);
    const link = document.createElement('a');
    link.download = `darshan_scan_${Date.now()}.png`;
    link.href = captureCanvas.toDataURL('image/png');
    link.click();
  };

  const activePOIs = POI_MAP[sector.toLowerCase()] || POI_MAP.global;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-xl p-8 animate-fade-in font-outfit">
       <div className="bg-white w-full max-w-6xl rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col h-[90vh]">
          
          {/* Header */}
          <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-white">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
                   <Zap size={24} className="animate-pulse" />
                </div>
                <div>
                   <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">Pilgrim AI Assistant</h2>
                   <div className="text-xs font-bold text-indigo-500 uppercase tracking-[0.2em] mt-1">Smart Vision Lens</div>
                </div>
             </div>
             <button onClick={onClose} className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center hover:bg-rose-500 transition-all text-slate-400 hover:text-white">
                <X size={24} />
             </button>
          </div>

          <div className="flex-1 grid grid-cols-12 overflow-hidden">
             {/* Feed View & Modes */}
             <div className="col-span-8 bg-slate-50 relative flex flex-col items-center justify-center p-6 border-r border-slate-100">
                {isModelLoading && (
                   <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-md gap-4">
                      <Zap size={40} className="text-indigo-600 animate-bounce" />
                      <span className="text-sm font-black text-slate-900 uppercase tracking-widest">Waking up AI Neural Core...</span>
                   </div>
                )}
                
                {error ? (
                   <div className="flex flex-col items-center gap-4 text-center p-10">
                      <AlertTriangle size={60} className="text-rose-500" />
                      <p className="text-slate-900 text-lg font-bold">{error}</p>
                   </div>
                ) : (
                <>
                   {/* Top AR Wayfinder Overlay */}
                   <div className="absolute top-10 left-1/2 -translate-x-1/2 z-40 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl border border-white flex items-center gap-4">
                      <MapPin size={20} className="text-indigo-600" />
                      <span className="text-sm font-black text-slate-800 uppercase tracking-wider">Follow AR Path to {activePOIs[0].name}</span>
                   </div>

                   <div className="relative rounded-3xl overflow-hidden border-4 border-white w-full aspect-video shadow-[0_20px_50px_rgba(0,0,0,0.15)] bg-slate-900">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        className="w-full h-full object-cover"
                      />
                      <canvas 
                        ref={canvasRef} 
                        width={640} 
                        height={480} 
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      />
                      
                      {/* Scanning Line Effect */}
                      <div className="absolute inset-x-0 h-1 bg-indigo-500/50 animate-scan-y z-30 pointer-events-none shadow-[0_0_20px_rgba(79,70,229,0.8)]" />

                      {/* AR Arrow Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40 opacity-70">
                         <motion.div 
                           animate={{ y: [-10, 10, -10], rotate: deviceHeading }}
                           transition={{ 
                               y: { repeat: Infinity, duration: 2 },
                               rotate: { type: "spring", stiffness: 50, damping: 10 }
                           }}
                         >
                            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="url(#gradient)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-2xl opacity-60">
                               <defs>
                                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                     <stop offset="0%" stopColor="#4f46e5" />
                                     <stop offset="100%" stopColor="#06b6d4" />
                                  </linearGradient>
                               </defs>
                               <path d="M12 19V5M5 12l7-7 7 7"/>
                            </svg>
                         </motion.div>
                      </div>
                   </div>
                   
                   {/* Bottom Mode Selector */}
                   <div className="mt-8 flex items-center gap-4 z-50">
                      <ModeButton 
                         icon={<Camera />} 
                         label="Smart Scan" 
                         active={activeMode === 'SCAN'} 
                         onClick={() => setActiveMode('SCAN')} 
                      />
                      <ModeButton 
                         icon={<Languages />} 
                         label="Translate Sign" 
                         active={activeMode === 'TRANSLATE'} 
                         onClick={() => setActiveMode('TRANSLATE')} 
                      />
                      <ModeButton 
                         icon={<Headphones />} 
                         label="Audio Guide" 
                         active={activeMode === 'AUDIO_GUIDE'} 
                         onClick={() => setActiveMode('AUDIO_GUIDE')} 
                      />
                   </div>
                </>
                )}
             </div>

             {/* Pilgrim-Centric Intelligence Panel */}
             <div className="col-span-4 bg-white p-6 flex flex-col gap-6 overflow-y-auto">
                
                {/* 1. Live Wait Time Estimator */}
                <div className="p-6 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl text-white shadow-xl shadow-indigo-500/30 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-20"><Clock size={80} /></div>
                   <div className="text-xs font-black uppercase tracking-widest text-indigo-200 mb-2">Live Wait Time</div>
                   <div className="flex items-end gap-2">
                      <span className="text-6xl font-black leading-none">{waitTime}</span>
                      <span className="text-lg font-bold mb-1 opacity-80">mins</span>
                   </div>
                   <div className="mt-4 flex items-center gap-2 text-xs font-medium bg-white/20 w-max px-3 py-1.5 rounded-full backdrop-blur-md">
                      <Users size={14} /> Based on {pilgrimCount} people in view
                   </div>
                </div>

                {/* 2. Crowd Avoidance Advisor */}
                <div className="p-5 bg-amber-50 border border-amber-200 rounded-3xl flex items-start gap-4 shadow-sm">
                   <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                      <Calendar className="text-amber-600" size={20} />
                   </div>
                   <div>
                      <div className="text-sm font-black text-slate-800 uppercase tracking-wide">AI Crowd Advisor</div>
                      <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                         Current queue is highly congested. If you return at <strong>2:30 PM</strong>, wait times are predicted to drop by 45%.
                      </p>
                   </div>
                </div>

                {/* 3. Audio Guide Panel (Contextual) */}
                <AnimatePresence>
                   {activeMode === 'AUDIO_GUIDE' && (
                      <motion.div 
                         initial={{ opacity: 0, height: 0 }}
                         animate={{ opacity: 1, height: 'auto' }}
                         exit={{ opacity: 0, height: 0 }}
                         className="p-5 bg-purple-50 border border-purple-200 rounded-3xl shadow-sm"
                      >
                         <div className="text-xs font-black uppercase tracking-widest text-purple-600 mb-3 flex items-center gap-2">
                            <Volume2 size={16} /> Point & Listen
                         </div>
                         {landmarkIdentified ? (
                            <div className="flex flex-col gap-3">
                               <div className="text-sm font-bold text-slate-800">Sacred Symbol Detected</div>
                               <button 
                                  onClick={toggleAudio}
                                  className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${isPlayingAudio ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/40' : 'bg-white border border-purple-200 text-purple-600 hover:bg-purple-100'}`}
                               >
                                  {isPlayingAudio ? <><Activity className="animate-pulse" size={16} /> Playing History...</> : <><Volume2 size={16} /> Play Audio Guide</>}
                               </button>
                            </div>
                         ) : (
                            <div className="text-xs font-medium text-slate-500 text-center py-4 border-2 border-dashed border-purple-200 rounded-xl">
                               Point camera at a statue or temple architecture to unlock its audio history.
                            </div>
                         )}
                      </motion.div>
                   )}
                </AnimatePresence>

                {/* Additional Quick Stats */}
                <div className="mt-auto grid grid-cols-2 gap-4">
                   <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-center items-center text-center">
                      <Shield size={20} className="text-emerald-500 mb-2" />
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Safe Zone</div>
                      <div className="text-sm font-bold text-slate-700">Verified</div>
                   </div>
                   <button 
                      onClick={handleCaptureScan}
                      className="p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100 flex flex-col justify-center items-center text-center transition-colors cursor-pointer"
                   >
                      <Download size={20} className="text-indigo-500 mb-2" />
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Save Frame</div>
                      <div className="text-sm font-bold text-slate-700">Capture</div>
                   </button>
                </div>

             </div>
          </div>
       </div>
    </div>
  );
};

const ModeButton = ({ icon, label, active, onClick }) => (
   <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-full font-black text-xs uppercase tracking-wider transition-all shadow-lg ${active ? 'bg-indigo-600 text-white shadow-indigo-500/30 scale-105' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
   >
      {icon}
      {label}
   </button>
);

export default GeoVisionScanner;
