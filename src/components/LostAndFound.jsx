import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Scan, CheckCircle, Package, AlertCircle, MapPin, Phone, Shield, Cpu, ChevronRight, RotateCcw, FileImage, Fingerprint } from 'lucide-react';

// --- Mock database of found items ---
const MOCK_FOUND_ITEMS = [
  {
    id: '#LF-89921',
    name: 'Black Leather Wallet',
    description: 'Contains ID cards. Surrendered at security.',
    location: 'VQC Complex, Gate 2',
    time: '10:45 AM',
    hub: 'PAC-1 Main Security Hub',
    confidence: 98.4,
    tag: 'PRIORITY',
  },
  {
    id: '#LF-77412',
    name: 'Silver Nokia Mobile Phone',
    description: 'Old model, found near prasadam queue.',
    location: 'Queue Line 4, Sector B',
    time: '08:20 AM',
    hub: 'PAC-3 Pilgrim Assistance',
    confidence: 91.2,
    tag: 'VERIFIED',
  },
  {
    id: '#LF-65533',
    name: 'Blue Devotee Bag / Jhola',
    description: 'Contains footwear and water bottle.',
    location: 'PAC-5 Cloak Room',
    time: '02:10 PM',
    hub: 'PAC-5 Security Desk',
    confidence: 87.7,
    tag: 'MATCH',
  },
];

const SCAN_PHASES = [
  { label: 'Initializing neural encoder...', pct: 0 },
  { label: 'Extracting visual feature vectors...', pct: 22 },
  { label: 'Querying 4,208 registered items...', pct: 45 },
  { label: 'Cross-referencing security grid...', pct: 68 },
  { label: 'Ranking candidate matches...', pct: 85 },
  { label: 'Generating confidence scores...', pct: 96 },
  { label: 'Match confirmed.', pct: 100 },
];

const TAG_COLORS = {
  PRIORITY: 'bg-red-100 text-red-700 border-red-200',
  VERIFIED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  MATCH: 'bg-indigo-100 text-indigo-700 border-indigo-200',
};

const LostAndFound = ({ isOpen, onClose }) => {
  const [step, setStep] = useState('upload'); // upload | scanning | matched | noMatch
  const [preview, setPreview] = useState(null);
  const [scanPhase, setScanPhase] = useState(0);
  const [scanProgress, setScanProgress] = useState(0);
  const [matchedItem, setMatchedItem] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  // Reset when closed
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep('upload');
        setPreview(null);
        setScanPhase(0);
        setScanProgress(0);
        setMatchedItem(null);
      }, 300);
    }
  }, [isOpen]);

  // Run scanning animation
  useEffect(() => {
    if (step !== 'scanning') return;
    let phaseIdx = 0;
    const advance = () => {
      if (phaseIdx >= SCAN_PHASES.length - 1) {
        setScanPhase(SCAN_PHASES.length - 1);
        setScanProgress(100);
        // Pick a random mock item
        const item = MOCK_FOUND_ITEMS[Math.floor(Math.random() * MOCK_FOUND_ITEMS.length)];
        setTimeout(() => {
          setMatchedItem(item);
          setStep('matched');
        }, 700);
        return;
      }
      phaseIdx++;
      setScanPhase(phaseIdx);
      setScanProgress(SCAN_PHASES[phaseIdx].pct);
      const delay = phaseIdx === SCAN_PHASES.length - 2 ? 800 : 450;
      setTimeout(advance, delay);
    };
    const timer = setTimeout(advance, 400);
    return () => clearTimeout(timer);
  }, [step]);

  const startScan = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    setStep('scanning');
    setScanPhase(0);
    setScanProgress(0);
  };

  const handleFileChange = (e) => startScan(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    startScan(e.dataTransfer.files[0]);
  };

  const handleReset = () => {
    setStep('upload');
    setPreview(null);
    setScanPhase(0);
    setScanProgress(0);
    setMatchedItem(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[50000] bg-slate-950/70 backdrop-blur-2xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-[2rem] shadow-[0_32px_80px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col font-outfit"
      >
        {/* ── Header ── */}
        <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 flex justify-between items-center overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute top-0 left-0 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-40 h-40 bg-violet-600/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-11 h-11 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center">
              <Cpu size={20} className="text-indigo-300" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-tighter leading-none">AI Recovery Grid</h2>
              <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em]">Neural Lost & Found Matrix</span>
            </div>
          </div>

          <div className="flex items-center gap-2 relative z-10">
            {step !== 'upload' && (
              <button
                onClick={handleReset}
                title="Start Over"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 text-white transition-all"
              >
                <RotateCcw size={15} />
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 text-white transition-all"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Step Indicator ── */}
        <div className="flex items-center gap-0 px-6 py-3 bg-slate-50 border-b border-slate-100">
          {['Upload', 'Scan', 'Result'].map((label, i) => {
            const stepMap = { 0: 'upload', 1: 'scanning', 2: 'matched' };
            const current = step === 'noMatch' ? 2 : step;
            const stepIdx = Object.values(stepMap).indexOf(current);
            const isActive = stepIdx === i;
            const isDone = stepIdx > i;
            return (
              <React.Fragment key={label}>
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${isDone ? 'bg-emerald-500 text-white' : isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    {isDone ? '✓' : i + 1}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-indigo-600' : isDone ? 'text-emerald-600' : 'text-slate-400'}`}>{label}</span>
                </div>
                {i < 2 && <ChevronRight size={12} className="text-slate-300 mx-2 shrink-0" />}
              </React.Fragment>
            );
          })}
        </div>

        {/* ── Body ── */}
        <div className="p-6 min-h-[360px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">

            {/* UPLOAD STEP */}
            {step === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col items-center text-center gap-5"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center shadow-inner">
                  <Fingerprint size={36} className="text-indigo-500" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Report Missing Item</h3>
                  <p className="text-[11px] text-slate-500 font-semibold mt-1 max-w-[260px] mx-auto leading-relaxed">
                    Upload a photo of your lost item. Our neural scanner will match it against the security recovery grid.
                  </p>
                </div>

                {/* Drag & Drop zone */}
                <label
                  className={`w-full cursor-pointer rounded-2xl border-2 border-dashed transition-all p-6 flex flex-col items-center gap-3 ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50'}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <FileImage size={28} className={`transition-colors ${isDragging ? 'text-indigo-500' : 'text-slate-400'}`} />
                  <div>
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-wider">Drag & Drop or Click to Select</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG, WEBP — up to 20MB</p>
                  </div>
                  <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </label>

                <div className="w-full relative group cursor-pointer" onClick={() => inputRef.current?.click()}>
                  <div className="absolute inset-0 bg-indigo-600 rounded-xl blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                  <div className="relative py-4 bg-indigo-600 text-white rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-700 transition-colors">
                    <Upload size={16} /> Choose Image & Begin Scan
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCANNING STEP */}
            {step === 'scanning' && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col items-center gap-6"
              >
                {/* Image with scan line */}
                <div className="relative w-44 h-44 shrink-0">
                  <img src={preview} alt="Scanning" className="w-full h-full object-cover rounded-2xl opacity-60 grayscale" />
                  {/* Corner brackets */}
                  <div className="absolute top-1 left-1 w-5 h-5 border-t-2 border-l-2 border-indigo-500 rounded-tl" />
                  <div className="absolute top-1 right-1 w-5 h-5 border-t-2 border-r-2 border-indigo-500 rounded-tr" />
                  <div className="absolute bottom-1 left-1 w-5 h-5 border-b-2 border-l-2 border-indigo-500 rounded-bl" />
                  <div className="absolute bottom-1 right-1 w-5 h-5 border-b-2 border-r-2 border-indigo-500 rounded-br" />
                  {/* Scan beam */}
                  <motion.div
                    animate={{ top: ['5%', '95%', '5%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] z-10"
                  />
                </div>

                {/* Phase label */}
                <div className="w-full text-center">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3 animate-pulse">
                    {SCAN_PHASES[scanPhase]?.label}
                  </p>
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                      animate={{ width: `${scanProgress}%` }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Neural Match Engine</span>
                    <span className="text-[9px] font-black text-indigo-600">{scanProgress}%</span>
                  </div>
                </div>

                {/* Live stats */}
                <div className="w-full grid grid-cols-3 gap-2">
                  {[
                    { label: 'Items Scanned', value: Math.floor((scanProgress / 100) * 4208).toLocaleString() },
                    { label: 'Sectors Active', value: '12' },
                    { label: 'Confidence', value: `${Math.min(98, Math.floor(scanProgress * 0.98)).toFixed(1)}%` },
                  ].map(stat => (
                    <div key={stat.label} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                      <div className="text-sm font-black text-slate-900 font-outfit">{stat.value}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-wider mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* MATCHED STEP */}
            {step === 'matched' && matchedItem && (
              <motion.div
                key="matched"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 250, damping: 22 }}
                className="w-full flex flex-col gap-4"
              >
                {/* Match confidence badge */}
                <div className="flex flex-col items-center gap-2">
                  <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
                    className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(52,211,153,0.4)]"
                  >
                    <CheckCircle size={30} className="text-white" />
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{matchedItem.confidence}% Match Found</h3>
                    <p className="text-[10px] text-slate-500 font-bold mt-0.5">Item located in the sacred grid security system</p>
                  </div>
                </div>

                {/* Item Card */}
                <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-4 p-4 border-b border-slate-100">
                    <div className="w-14 h-14 bg-slate-200 rounded-xl overflow-hidden shrink-0 border border-slate-300">
                      <img src={preview} alt="Match" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${TAG_COLORS[matchedItem.tag]}`}>{matchedItem.tag}</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{matchedItem.id}</span>
                      </div>
                      <p className="text-sm font-black text-slate-900 uppercase truncate">{matchedItem.name}</p>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">{matchedItem.description}</p>
                    </div>
                  </div>

                  {/* Location Info */}
                  <div className="divide-y divide-slate-100">
                    <div className="flex items-center gap-3 px-4 py-3">
                      <MapPin size={13} className="text-indigo-500 shrink-0" />
                      <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Found Location</p>
                        <p className="text-[11px] font-black text-slate-800">{matchedItem.location} · {matchedItem.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-3">
                      <Shield size={13} className="text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Claim At</p>
                        <p className="text-[11px] font-black text-slate-800">{matchedItem.hub}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Claim Instructions */}
                <div className="w-full p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-amber-800 leading-relaxed">
                    Bring a valid government-issued photo ID to claim this item. Reference: <span className="font-black">{matchedItem.id}</span>. Hub is open 24/7.
                  </p>
                </div>

                {/* CTA buttons */}
                <div className="flex gap-3 mt-1">
                  <button
                    onClick={handleReset}
                    className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={13} /> Scan Another
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={13} /> Acknowledge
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

export default LostAndFound;
