import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Map, Users, Heart, Baby, Footprints,
  Globe2, Sparkles, Clock, Navigation, CheckCircle, X, Sun, Coffee, Calendar, Wallet,
  Home, AlertCircle
} from 'lucide-react';
import { generateSmartItinerary } from '../services/pilgrimPlannerService';

const PilgrimPlanner = ({ sector = 'tirupati', isOpen, onClose, onVisualizeRoute }) => {
  const [step, setStep] = useState('input'); // input | generating | result
  const [formData, setFormData] = useState({
  adults: 2,
  seniors: 0,
  children: 0,
  preferredPace: 'Moderate',
  language: 'English',
  travelMode: 'Local Bus/Vehicle',
  stayType: 'Day Trip'
});
  const [itinerary, setItinerary] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);

  const handleGenerate = async () => {
    setStep('generating');
    const result = await generateSmartItinerary(sector, formData);
    setItinerary(result);
    setCompletedSteps([]);
    setStep('result');
  };

  const toggleStep = (idx) => {
    setCompletedSteps(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const updateForm = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  const renderIcon = (type) => {
    switch (type) {
      case 'travel': return <Map size={16} />;
      case 'wait': return <Clock size={16} />;
      case 'darshan': return <Sun size={16} />;
      case 'rest': return <Coffee size={16} />;
      default: return <Navigation size={16} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[7000] bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-6" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col font-outfit"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-700 p-7 flex items-center justify-between relative overflow-hidden shrink-0 shadow-lg">
          <div className="absolute inset-0 opacity-30 bg-[url('/noise.png')] mix-blend-overlay" />
          <div className="absolute top-0 left-[-100%] w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] animate-shine pointer-events-none" />
          <div className="flex items-center justify-between relative z-10 w-full">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl relative group">
                <Calendar size={32} className="text-white group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex flex-col">
                <div className="text-[10px] font-black text-indigo-100 uppercase tracking-[0.4em] mb-0.5 opacity-80">Grid Orchestrator v1.0</div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-none font-outfit">Smart Itinerary</h2>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={onClose} className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center hover:bg-rose-500/20 text-white border border-white/10 relative z-20 transition-colors">
                <X size={22} />
              </button>
            </div>
          </div>
        </div>

        <div className="p-8 overflow-y-auto overflow-x-hidden flex-1 relative">
          <AnimatePresence mode="wait">
            {/* STEP 1: INPUT */}
            {step === 'input' && (
              <motion.div key="input" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-8">Establish Personnel Matrix</p>

                <div className="space-y-8">
                  {/* Group Composition */}
                  <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-200 relative overflow-hidden group hover:border-indigo-200 transition-all">
                    <div className="flex items-center gap-3 mb-6 text-indigo-600 relative z-10">
                      <Users size={20} />
                      <span className="text-[11px] font-black uppercase tracking-widest font-outfit">Mission Members</span>
                    </div>
                    <div className="grid grid-cols-3 gap-6 relative z-10">
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Adults</span>
                        <div className="flex items-center gap-4 bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm">
                          <button onClick={() => updateForm('adults', Math.max(1, formData.adults - 1))} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">-</button>
                          <span className="font-black text-slate-800 w-4 text-center">{formData.adults}</span>
                          <button onClick={() => updateForm('adults', formData.adults + 1)} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">+</button>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1"><Heart size={12} className="text-rose-500" /> Seniors</span>
                        <div className="flex items-center gap-4 bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm">
                          <button onClick={() => updateForm('seniors', Math.max(0, formData.seniors - 1))} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">-</button>
                          <span className="font-black text-slate-800 w-4 text-center">{formData.seniors}</span>
                          <button onClick={() => updateForm('seniors', formData.seniors + 1)} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">+</button>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1"><Baby size={12} className="text-blue-500" /> Kids</span>
                        <div className="flex items-center gap-4 bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm">
                          <button onClick={() => updateForm('children', Math.max(0, formData.children - 1))} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">-</button>
                          <span className="font-black text-slate-800 w-4 text-center">{formData.children}</span>
                          <button onClick={() => updateForm('children', formData.children + 1)} className="text-slate-400 hover:text-indigo-600 font-bold transition-colors">+</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-4 text-emerald-600">
                      <Footprints size={20} />
                      <span className="text-[11px] font-black uppercase tracking-widest font-outfit">Preferred Pace</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {['Relaxed', 'Moderate', 'Fast'].map(p => (
                        <button
                          key={p}
                          onClick={() => updateForm('preferredPace', p)}
                          className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${formData.preferredPace === p
                              ? 'bg-emerald-500 text-white border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                              : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-emerald-500/50 hover:text-emerald-600'
                            }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-4 text-amber-600">
                      <Globe2 size={20} />
                      <span className="text-[11px] font-black uppercase tracking-widest font-outfit">Guidance Language</span>
                    </div>
                    <select
                      value={formData.language}
                      onChange={e => updateForm('language', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold p-5 rounded-[1.5rem] focus:outline-none focus:border-indigo-500 transition-all shadow-sm"
                    >
                      <option value="English">English</option>
                      <option value="Telugu">Telugu (తెలుగు)</option>
                      <option value="Tamil">Tamil (தமிழ்)</option>
                      <option value="Hindi">Hindi (हिंदी)</option>
                      <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                    </select>
                  </div>

                  {/* Travel Mode */}
                  <div className="mt-6">
                    <div className="flex items-center gap-3 mb-4 text-blue-600">
                      <Home size={20} />
                      <span className="text-[11px] font-black uppercase tracking-widest font-outfit">Travel Mode</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {['Local Bus/Vehicle', 'Trek on Foot (Walking path)'].map(mode => (
                        <button
                          key={mode}
                          onClick={() => updateForm('travelMode', mode)}
                          className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${formData.travelMode === mode
                            ? 'bg-blue-500 text-white border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]'
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-blue-500/50 hover:text-blue-600'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stay Type */}
                  <div className="mt-6">
                    <div className="flex items-center gap-3 mb-4 text-green-600">
                      <Home size={20} />
                      <span className="text-[11px] font-black uppercase tracking-widest font-outfit">Stay Type</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {['Day Trip (No Stay)', 'Overnight Stay'].map(stay => (
                        <button
                          key={stay}
                          onClick={() => updateForm('stayType', stay)}
                          className={`py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${formData.stayType === stay
                            ? 'bg-green-500 text-white border-green-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-green-500/50 hover:text-green-600'
                          }`}
                        >
                          {stay}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Senior Warning Alert */}
                  {formData.seniors > 0 && formData.travelMode === 'Trek on Foot (Walking path)' && (
                    <div className="mt-4 p-4 bg-amber-100 border border-amber-200 rounded-lg flex items-start gap-2">
                      <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-[10px] font-black text-amber-800">⚠️ Walking the mountain stairs is not recommended for senior pilgrims. Please consider local transit instead.</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleGenerate}
                  className="w-full mt-10 py-6 bg-indigo-600 text-white rounded-[2rem] text-[12px] font-black uppercase tracking-[0.3em] hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/20 active:scale-95 group"
                >
                  <Sparkles size={18} className="group-hover:animate-spin" />
                  Establish Smart Plan
                </button>
              </motion.div>
            )}

            {/* STEP 2: GENERATING */}
            {step === 'generating' && (
              <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-16">
                <div className="relative mb-10">
                  <div className="w-24 h-24 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                  <Sparkles size={32} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2 font-outfit">Analyzing Grid Dynamics</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] text-center max-w-[300px] leading-relaxed">
                  Synchronizing real-time crowd flow & weather telemetry...
                </p>
              </motion.div>
            )}

            {/* STEP 3: RESULT */}
            {step === 'result' && itinerary && (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>

                {/* Result Header Info */}
                <div className="bg-indigo-50 p-8 rounded-[3rem] border border-indigo-100 mb-10 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
                  <div className="flex justify-between items-end relative z-10">
                    <div>
                      <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-2">Your Pilgrimage Guide</div>
                      <div className="text-3xl font-black text-slate-900 uppercase tracking-tighter font-outfit leading-none mb-1">
                        {itinerary.estimatedDuration}
                      </div>
                      <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                        <Wallet size={10} />
                        Est. Total Cost: {itinerary.totalEstimatedCost}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 mt-2">
                        {completedSteps.length} of {itinerary.timeline.length} Stages Completed
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="w-16 h-16 rounded-2xl bg-white border border-indigo-100 flex flex-col items-center justify-center shadow-sm">
                        <span className="text-xl font-black text-indigo-600">{Math.round((completedSteps.length / itinerary.timeline.length) * 100)}%</span>
                        <span className="text-[7px] font-black text-indigo-400 uppercase tracking-widest">Progress</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-6 h-1 w-full bg-indigo-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(completedSteps.length / itinerary.timeline.length) * 100}%` }}
                      className="h-full bg-indigo-600 shadow-sm"
                    />
                  </div>

                  {/* Route Visualization Button */}
                  {itinerary.route && (
                    <button
                      onClick={() => onVisualizeRoute(itinerary.route)}
                      className="mt-6 w-full py-4 bg-white border border-indigo-200 text-indigo-600 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95"
                    >
                      <Map size={16} /> Visualize Itinerary on Map
                    </button>
                  )}
                </div>

                {/* Timeline */}
                <div className="relative pl-8 space-y-8 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  <AnimatePresence>
                    {itinerary.timeline.map((item, idx) => (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={idx}
                        onClick={() => toggleStep(idx)}
                        className={`relative group cursor-pointer transition-all duration-500 ${completedSteps.includes(idx) ? 'opacity-50 grayscale scale-95' : ''}`}
                      >
                        {/* Timeline Dot */}
                        <div className={`absolute -left-[37px] w-6 h-6 rounded-full flex items-center justify-center border-[3px] border-white shadow-md z-10 transition-all duration-500 ${completedSteps.includes(idx) ? 'bg-emerald-500 text-white' : (item.type === 'darshan' ? 'bg-amber-500 text-white' : 'bg-indigo-500 text-white')
                          }`}>
                          {completedSteps.includes(idx) ? <CheckCircle size={14} /> : renderIcon(item.type)}
                        </div>

                        <div className={`p-6 rounded-[2rem] border transition-all duration-500 ${completedSteps.includes(idx)
                            ? 'bg-emerald-50 border-emerald-100'
                            : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-indigo-200 hover:shadow-sm'
                          }`}>
                          <div className="flex justify-between items-start mb-2">
                            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em] font-mono">{item.time}</div>
                            <div className="flex gap-2">
                              {item.cost > 0 && (
                                <div className="px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-[8px] font-black text-emerald-600 uppercase">
                                  ₹{item.cost}
                                </div>
                              )}
                              <div className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[8px] font-black text-slate-500 uppercase shadow-sm">
                                {item.live_status}
                              </div>
                            </div>
                          </div>
                          <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2 font-outfit">{item.title}</h4>
                          <p className="text-xs text-slate-600 font-bold leading-relaxed mb-4">{item.desc}</p>

                          <div className="flex items-center gap-2 mb-4 p-3 bg-indigo-50 rounded-2xl border border-indigo-100">
                            <Sparkles size={12} className="text-indigo-500" />
                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Tip: {item.quick_tip}</span>
                          </div>

                          <button
                            onClick={(e) => { e.stopPropagation(); toggleStep(idx); }}
                            className={`w-full py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border shadow-sm ${completedSteps.includes(idx)
                                ? 'bg-emerald-500 text-white border-emerald-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                              }`}
                          >
                            {completedSteps.includes(idx) ? 'Stage Secured' : 'Mark as Complete'}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="mt-10 p-6 bg-amber-50 border border-amber-200 rounded-[2rem] flex gap-4 items-start group shadow-sm">
                  <Sparkles size={20} className="text-amber-500 shrink-0 mt-1 animate-pulse" />
                  <p className="text-[11px] font-black text-amber-700 uppercase tracking-wide leading-relaxed font-outfit">
                    {itinerary.aiNote}
                  </p>
                </div>

                <div className="flex gap-4 mt-10">
                  {itinerary.locked ? (
                    <div className="flex-1 py-5 bg-emerald-600 text-white rounded-2xl text-[12px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20">
                      <CheckCircle size={20} /> Itinerary Locked
                    </div>
                  ) : (
                    <>
                      <button onClick={() => setStep('input')} className="flex-1 py-5 bg-slate-50 border border-slate-200 text-slate-600 rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] hover:bg-slate-100 transition-all shadow-sm">
                        Reset Matrix
                      </button>
                      <button onClick={() => {
                        setItinerary({ ...itinerary, locked: true });
                        setTimeout(onClose, 1500);
                      }} className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] shadow-lg hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-3">
                        Commit Plan
                      </button>
                    </>
                  )}
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default PilgrimPlanner;

