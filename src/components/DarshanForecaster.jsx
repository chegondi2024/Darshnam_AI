import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, AlertTriangle, TrendingDown, Sun,
  X, Sparkles, Activity, Clock, Users, Navigation, Info, Cpu, Globe, Terminal, ChevronRight, Home, ArrowLeft, Ticket
} from 'lucide-react';
import { generate30DayForecast } from '../services/forecasterService';
import { getSmartBookingSlots } from '../services/predictionService';

const DarshanForecaster = ({ sector = 'tirupati', isOpen, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      generate30DayForecast(sector).then(res => {
        setData(res);
        setSelectedDay(res.days[0]);
        setLoading(false);
      });
    }
  }, [isOpen, sector]);

  if (!isOpen) return null;

  const getColor = (type) => {
    switch (type) {
      case 'low': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.05)]';
      case 'medium': return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600';
      case 'high': return 'bg-orange-500/10 border-orange-500/20 text-orange-600';
      case 'extreme': return 'bg-red-500/10 border-red-500/20 text-red-600 animate-pulse-sacred';
      default: return 'bg-slate-50 text-slate-400';
    }
  };

  const getIntensityBarColor = (type) => {
    switch (type) {
      case 'low': return 'bg-emerald-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'extreme': return 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="fixed inset-0 z-[7000] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-8 select-none" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] bg-white/95 backdrop-blur-3xl rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col border border-white"
      >
        {/* HEADER: MISSION ORACLE */}
        <div className="bg-slate-50/50 p-8 flex items-center justify-between border-b border-slate-100 shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-transparent" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-[1.5rem] flex items-center justify-center border border-yellow-500/20 shadow-xl">
              <Cpu size={32} className="text-yellow-600 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-black text-yellow-600 uppercase tracking-[0.5em] mb-1">Neural Predictive Oracle</div>
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">30-Day Grid Projection</h2>
            </div>
          </div>
          <div className="flex items-center gap-3 relative z-10">
            <button
              onClick={onClose}
              className="h-12 px-6 bg-white rounded-2xl flex items-center gap-2 hover:bg-slate-50 hover:text-slate-900 transition-all active:scale-90 text-slate-500 border border-slate-200 shadow-sm font-black text-[10px] uppercase tracking-widest"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={onClose}
              className="h-12 px-6 bg-white rounded-2xl flex items-center gap-2 hover:bg-slate-50 hover:text-slate-900 transition-all active:scale-90 text-slate-500 border border-slate-200 shadow-sm font-black text-[10px] uppercase tracking-widest"
            >
              <Home size={16} /> Home
            </button>
            <button
              onClick={onClose}
              className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all active:scale-90 text-red-500 border border-red-100 shadow-sm"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row relative">
          {loading ? (
            <div className="absolute inset-0 z-20 bg-white/90 backdrop-blur-xl flex flex-col items-center justify-center">
              <div className="relative mb-10">
                <Activity size={60} className="text-yellow-600 animate-pulse" />
                <div className="absolute inset-0 bg-yellow-500/10 blur-3xl animate-ping rounded-full" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2 font-outfit">Calculating Future Vectors</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] text-center max-w-[300px] leading-relaxed">
                Synchronizing historical crowd matrices and festival telemetry for {sector.toUpperCase()}...
              </p>
            </div>
          ) : (
            <>
              {/* LEFT SIDE: HEATMAP MATRIX */}
              <div className="flex-1 p-10 overflow-y-auto sacred-scrollbar border-r border-slate-100">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex flex-col">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter font-outfit">Heatmap Matrix</h3>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Global Sentiment Prediction</span>
                  </div>
                  <div className="flex gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" /><span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Low</span></div>
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]" /><span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Med</span></div>
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" /><span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">High</span></div>
                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.4)] animate-pulse" /><span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Peak</span></div>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-4">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                    <div key={d} className="text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] pb-4">{d}</div>
                  ))}

                  {Array.from({ length: data?.days[0]?.date?.getDay() || 0 }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square rounded-2xl bg-slate-50/50 border border-slate-100/50" />
                  ))}

                  <AnimatePresence>
                    {data?.days.map((day, idx) => (
                      <motion.button
                        key={idx}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.02 }}
                        onClick={() => setSelectedDay(day)}
                        className={`aspect-square rounded-2xl border transition-all duration-500 flex flex-col items-center justify-center relative group overflow-hidden ${selectedDay?.dateString === day.dateString
                            ? 'ring-2 ring-slate-900 ring-offset-4 ring-offset-white scale-110 z-10 shadow-[0_15px_35px_rgba(0,0,0,0.1)]'
                            : 'hover:scale-105 hover:z-10 opacity-90 hover:opacity-100 border-slate-100'
                          } ${getColor(day.type)}`}
                      >
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                        <span className="text-[8px] font-black uppercase tracking-widest opacity-60 mb-1">{day.dayName.substring(0, 3)}</span>
                        <span className="text-2xl font-black leading-none font-outfit">{day.dayNumber}</span>
                        {day.festival && (
                          <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                        )}
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="mt-10 p-6 bg-yellow-50 border border-yellow-100 rounded-[2.5rem] flex gap-5 items-center group/rec shadow-sm">
                  <div className="p-4 bg-white rounded-2xl border border-yellow-200 group-hover/rec:bg-yellow-500 group-hover/rec:text-white transition-all duration-500 shadow-md">
                    <Sparkles size={20} className="text-yellow-600 group-hover/rec:text-white" />
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-[10px] font-black text-yellow-700 uppercase tracking-[0.4em] mb-1">Grid Deployment Recommendation</span>
                    <p className="text-[12px] font-black text-slate-700 uppercase tracking-wide leading-relaxed">
                      {data?.recommendation}
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE: DAILY INTEL PANEL */}
              <div className="w-full lg:w-[400px] bg-slate-50/50 p-10 flex flex-col relative border-t lg:border-t-0 lg:border-l border-slate-100 backdrop-blur-3xl">
                {selectedDay ? (
                  <motion.div
                    key={selectedDay.dateString}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col h-full"
                  >
                    <div className="mb-10">
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-3">Daily Sector Vector</div>
                      <h2 className="text-5xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2 font-outfit">
                        {selectedDay.dayNumber} <span className="text-2xl text-slate-400 font-normal">{selectedDay.date.toLocaleString('default', { month: 'long' })}</span>
                      </h2>
                      <div className="text-[11px] font-black text-yellow-600 uppercase tracking-[0.4em]">{selectedDay.dayName} MISSION LOG</div>
                    </div>

                    {selectedDay.festival && (
                      <div className="mb-8 p-6 bg-red-50 border border-red-100 rounded-[2.5rem] relative overflow-hidden group/fest shadow-sm">
                        <div className="absolute -top-4 -right-4 p-2 opacity-10 group-hover/fest:opacity-20 transition-opacity"><AlertTriangle size={80} className="text-red-500" /></div>
                        <div className="flex items-center gap-3 mb-2 relative z-10">
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
                          <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em]">Sacred Festival Protocol</span>
                        </div>
                        <div className="text-lg font-black text-slate-900 uppercase tracking-tighter relative z-10 font-outfit">{selectedDay.festival}</div>
                      </div>
                    )}

                    <div className="space-y-8 flex-1">
                      <div>
                        <div className="flex justify-between items-end mb-3 px-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Neural Pressure Load</span>
                          <span className="text-xl font-black text-slate-900 font-mono">{Math.round(selectedDay.intensity * 100)}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden shadow-inner">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${selectedDay.intensity * 100}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full ${getIntensityBarColor(selectedDay.type)}`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-slate-100 p-6 rounded-3xl flex flex-col items-center justify-center text-center hover:border-indigo-200 transition-all shadow-sm">
                          <div className="w-10 h-10 rounded-2xl bg-yellow-50 flex items-center justify-center mb-4">
                            <Clock size={22} className="text-yellow-600" />
                          </div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Est. Wait</span>
                          <span className="text-xl font-black text-slate-900 tracking-tighter font-outfit">{selectedDay.estimatedWaitTime}</span>
                        </div>
                        <div className="bg-white border border-slate-100 p-6 rounded-3xl flex flex-col items-center justify-center text-center hover:border-emerald-200 transition-all shadow-sm">
                          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
                            <Users size={22} className="text-white" />
                          </div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Flow Profile</span>
                          <span className="text-sm font-black text-slate-900 uppercase tracking-tighter font-outfit">{selectedDay.type}</span>
                        </div>
                      </div>

                      <div className="p-6 bg-white border border-slate-100 rounded-[2.5rem] mt-4 relative overflow-hidden group/reason shadow-sm">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover/reason:opacity-100 transition-opacity" />
                        <div className="flex gap-4 items-start relative z-10">
                          <Info size={20} className="text-yellow-600 shrink-0 mt-0.5" />
                          <p className="text-[13px] font-bold text-slate-600 leading-relaxed font-outfit">
                            {selectedDay.reason}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={16} className="text-emerald-500" />
                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">AI Optimal Booking Slots</span>
                      </div>
                      
                      {(() => {
                        const { slots, isPeakDay } = getSmartBookingSlots(sector, selectedDay.intensity);
                        if (isPeakDay) return (
                          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl">
                            <span className="text-[9px] font-black text-red-600 uppercase tracking-widest block mb-1">⚠ Peak Day Warning</span>
                            <span className="text-sm font-black text-slate-800">No slots recommended. Darshan wait may exceed 24hrs. Consider an alternate date.</span>
                          </div>
                        );
                        return (
                          <div className="grid grid-cols-2 gap-3">
                            {slots.map((slot, i) => (
                              <button key={i} className="flex flex-col items-start px-4 py-4 bg-emerald-50 hover:bg-emerald-500 hover:text-white transition-all rounded-2xl border border-emerald-100 group/slot text-left">
                                <span className="text-[9px] font-black uppercase tracking-widest mb-1 text-emerald-700 group-hover/slot:text-white/80">{slot.label}</span>
                                <span className="text-xl font-black font-outfit mb-1">{slot.time}</span>
                                <span className="text-[8px] font-bold opacity-60 group-hover/slot:opacity-80 leading-tight">{slot.reason}</span>
                                <div className="mt-2 flex items-center gap-1 text-[8px] font-black uppercase tracking-widest opacity-0 group-hover/slot:opacity-100 transition-all">
                                  <Ticket size={10} /> Book This Slot
                                </div>
                              </button>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="mt-8 pt-8 border-t border-slate-100">
                      <button
                        onClick={onClose}
                        className="w-full py-5 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.4em] hover:bg-yellow-600 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3 font-outfit"
                      >
                        <ChevronRight size={18} /> ACKNOWLEDGE ORACLE
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full opacity-20">
                    <Globe size={80} className="text-slate-400 mb-6 animate-spin-slow" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">Establishing Daily Link...</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default DarshanForecaster;
