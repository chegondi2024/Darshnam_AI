import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, HeartPulse, Megaphone, Users, Zap,
  MapPin, Send, CheckCircle, X, Activity, Shield, Info, ChevronRight, AlertCircle, Radar, Search
} from 'lucide-react';

const CATEGORIES = [
  { id: 'medical', icon: HeartPulse, label: 'Medical Emergency', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30', urgency: 'CRITICAL', glow: 'shadow-[0_0_20px_rgba(239,68,68,0.2)]' },
  { id: 'missing_person', icon: Users, label: 'Missing Person', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30', urgency: 'IMMEDIATE', glow: 'shadow-[0_0_20px_rgba(59,130,246,0.2)]' },
  { id: 'lost_item', icon: Search, label: 'Lost Item', color: 'text-cyan-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', urgency: 'MODERATE', glow: 'shadow-[0_0_20px_rgba(6,182,212,0.2)]' },
  { id: 'crowd_panic', icon: Zap, label: 'Crowd Panic', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', urgency: 'CRITICAL', glow: 'shadow-[0_0_20px_rgba(249,115,22,0.2)]' },
  { id: 'theft', icon: Shield, label: 'Theft / Security', color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30', urgency: 'HIGH', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.2)]' },
  { id: 'general', icon: Megaphone, label: 'General Report', color: 'text-slate-400', bg: 'bg-white/5', border: 'border-white/10', urgency: 'LOW', glow: '' },
];

const SECTOR_NAMES = {
  tirupati: 'Tirupati', vijayawada: 'Vijayawada', srisailam: 'Srisailam',
  simhachalam: 'Simhachalam', annavaram: 'Annavaram', sabarimala: 'Sabarimala',
  madurai_meenakshi: 'Madurai', varanasi_kashi: 'Varanasi', puri_jagannath: 'Puri',
  kedarnath: 'Kedarnath', badrinath: 'Badrinath', somnath: 'Somnath'
};

let caseCounter = 1;
const generateCaseId = (sector) => {
  const d = new Date();
  const dateStr = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  return `SOS-${sector.toUpperCase()}-${dateStr}-${String(caseCounter++).padStart(3,'0')}`;
};

const EmergencyReporter = ({ sector = 'tirupati', isOpen, onClose }) => {
  const [step, setStep] = useState('select'); // select | describe | submitted
  const [selected, setSelected] = useState(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Unknown Location');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [currentCase, setCurrentCase] = useState(null);

  const getGPS = () => {
    setGpsLoading(true);
    navigator.geolocation?.getCurrentPosition(
      pos => {
        setLocation(`${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E`);
        setGpsLoading(false);
      },
      () => { setLocation('GPS Denied — Location Unknown'); setGpsLoading(false); },
      { timeout: 6000 }
    );
  };

  const handleSubmit = () => {
    const caseId = generateCaseId(sector);
    const report = {
      id: caseId,
      category: selected,
      description: description || 'No additional description provided.',
      location,
      sector,
      timestamp: new Date().toLocaleTimeString('en-IN'),
      urgency: CATEGORIES.find(c => c.id === selected)?.urgency || 'MODERATE'
    };
    setCurrentCase(report);
    setReports(prev => [report, ...prev].slice(0, 5));
    setStep('submitted');

    // Trigger Global Mission Notification
    window.dispatchEvent(new CustomEvent('SOS_BROADCAST', { detail: report }));

    // Play alert sound
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch(e) {}
  };

  const reset = () => {
    setStep('select');
    setSelected(null);
    setDescription('');
    setLocation('Unknown Location');
    setCurrentCase(null);
  };

  if (!isOpen) return null;

  const cat = CATEGORIES.find(c => c.id === selected);

  return (
    <div className="fixed inset-0 z-[7000] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-8 select-none" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-white/90 backdrop-blur-3xl rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.15)] overflow-hidden border border-white"
      >
        {/* HEADER: EMERGENCY PROTOCOL */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 p-8 flex items-center justify-between relative overflow-hidden group">
          <div className="absolute inset-0 opacity-10 animate-pulse bg-white" />
          <div className="absolute -right-10 -top-10 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertCircle size={200} className="text-white" />
          </div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-[1.5rem] flex items-center justify-center border border-white/30 shadow-2xl backdrop-blur-md">
              <Radar size={32} className="text-white animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-black text-white/70 uppercase tracking-[0.5em] mb-1">Direct SOS Link</div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none font-outfit">{SECTOR_NAMES[sector]} HUB EMERGENCY</h2>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-90 text-white relative z-10 border border-white/20">
            <X size={20} />
          </button>
        </div>

        <div className="p-10">
          <AnimatePresence mode="wait">

            {/* STEP 1: SELECT CATEGORY */}
            {step === 'select' && (
              <motion.div key="select" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8">Establish Incident Classification</p>
                <div className="grid grid-cols-2 gap-4">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => { setSelected(cat.id); setStep('describe'); }}
                      className={`flex flex-col items-center gap-4 p-6 rounded-[2.5rem] border bg-white shadow-sm transition-all duration-500 hover:scale-105 active:scale-95 group relative overflow-hidden ${cat.border} ${cat.glow}`}
                    >
                      <div className={`absolute inset-0 ${cat.bg} opacity-30 group-hover:opacity-50 transition-opacity`} />
                      <cat.icon size={32} className={`${cat.color} relative z-10`} />
                      <span className={`text-[11px] font-black uppercase tracking-widest text-center ${cat.color} relative z-10`}>{cat.label}</span>
                    </button>
                  ))}
                </div>

                {/* MISSION LOGS */}
                {reports.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Neural Session Audit</p>
                    <div className="space-y-2">
                       {reports.slice(0, 2).map(r => (
                         <div key={r.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                           <div className="flex items-center gap-3">
                              <Shield size={14} className="text-slate-400" />
                              <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{r.id}</span>
                           </div>
                           <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter ${r.urgency === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'}`}>{r.urgency}</span>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 2: DESCRIBE */}
            {step === 'describe' && cat && (
              <motion.div key="describe" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className={`flex items-center gap-5 p-8 rounded-[2.5rem] bg-white border ${cat.border} mb-8 relative overflow-hidden group shadow-sm`}>
                  <div className={`absolute inset-0 ${cat.bg} opacity-20 group-hover:opacity-40 transition-opacity`} />
                  <cat.icon size={40} className={`${cat.color} relative z-10`} />
                  <div className="relative z-10">
                    <p className={`text-xl font-black uppercase tracking-tighter font-outfit ${cat.color}`}>{cat.label}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Priority Protocol: {cat.urgency}</p>
                  </div>
                </div>

                <div className="relative mb-6">
                   <textarea
                     className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] p-8 text-lg font-bold text-slate-900 placeholder:text-slate-300 resize-none focus:outline-none focus:border-red-500 transition-all font-outfit shadow-inner"
                     rows={3}
                     placeholder="Mission details (Optional briefing)..."
                     value={description}
                     onChange={e => setDescription(e.target.value)}
                   />
                   <div className="absolute bottom-4 right-6 opacity-20"><Info size={24} className="text-slate-400" /></div>
                </div>

                <button
                  onClick={getGPS}
                  disabled={gpsLoading}
                  className="w-full flex items-center gap-4 justify-center py-5 mb-8 bg-slate-50 border border-slate-200 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 hover:bg-slate-100 transition-all group"
                >
                  <MapPin size={18} className={gpsLoading ? 'animate-bounce text-blue-500 shadow-[0_0_15px_#3b82f6]' : 'group-hover:text-slate-900 transition-colors'} />
                  {gpsLoading ? 'Establishing Uplink...' : location === 'Unknown Location' ? 'Synchronize GPS Coordinates' : `📍 ${location}`}
                </button>

                <div className="flex gap-4">
                  <button onClick={() => setStep('select')} className="flex-1 py-5 border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all font-outfit">
                    BACK
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 py-5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] hover:shadow-[0_15px_35px_rgba(220,38,38,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl font-outfit"
                  >
                    <Send size={16} /> BROADCAST SOS
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: SUBMITTED */}
            {step === 'submitted' && currentCase && (
              <motion.div key="submitted" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <div className="relative mb-10 inline-block">
                   <div className="w-24 h-24 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)] relative z-10">
                     <CheckCircle size={48} className="text-emerald-500" />
                   </div>
                   <div className="absolute inset-0 bg-emerald-500/20 blur-3xl animate-ping rounded-full" />
                </div>
                
                <h3 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-2 font-outfit">SOS TRANSMITTED</h3>
                <p className="text-[12px] font-black text-emerald-500 uppercase tracking-[0.5em] mb-10">Neural Mission Hub Synchronized</p>
                
                <div className="bg-slate-50 rounded-[2.5rem] p-8 text-left mb-10 border border-slate-200 relative overflow-hidden group shadow-inner">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 relative z-10">Mission Case Log</div>
                  <div className="space-y-4 relative z-10">
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Case ID</span><span className="font-mono text-slate-900 text-sm font-bold">{currentCase.id}</span></div>
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</span><span className="font-black text-slate-900 text-sm uppercase font-outfit">{CATEGORIES.find(c=>c.id===currentCase.category)?.label}</span></div>
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority</span><span className={`font-black text-sm uppercase font-outfit ${currentCase.urgency==='CRITICAL'?'text-red-600':'text-yellow-600'}`}>{currentCase.urgency}</span></div>
                    <div className="flex justify-between items-center pt-4 border-t border-slate-200"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</span><span className="font-black text-slate-700 text-xs text-right max-w-[60%] truncate font-mono">{currentCase.location}</span></div>
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pulse Time</span><span className="font-black text-slate-500 text-xs font-mono">{currentCase.timestamp}</span></div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={reset} className="flex-1 py-5 border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all font-outfit">
                    NEW PROTOCOL
                  </button>
                  <button onClick={onClose} className="flex-1 py-5 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 font-outfit">
                    CLOSE CONSOLE <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
   );
};


export default EmergencyReporter;
