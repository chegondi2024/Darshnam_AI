import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Star, Calendar, Target, Award, Zap, ChevronRight, X, Clock, MapPin, ScrollText, Loader2 } from 'lucide-react';

const SpiritualTracker = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState({
    visits: 0,
    rituals: 0,
    points: 0,
    level: 1,
    streak: 0
  });
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
     if (isOpen) {
        fetchSadhanaData();
     }
  }, [isOpen]);

  const fetchSadhanaData = async () => {
     try {
        setLoading(true);
        const [historyRes, ticketsRes] = await Promise.all([
           fetch('/api/history'),
           fetch('/api/tickets')
        ]);
        const history = await historyRes.json();
        const tickets = await ticketsRes.json();

        // Calculate Stats
        const visits = history.length;
        const rituals = (tickets || []).filter(t => t.type.toLowerCase().includes('seva') || t.type.toLowerCase().includes('pooja')).length;
        const level = Math.floor(visits / 3) + 1;
        const points = (visits * 100) + (rituals * 50);
        
        setStats({ visits, rituals, points, level, streak: visits > 0 ? 3 : 0 });

        // Map Milestones
        const combined = [
           ...(history || []).map(h => ({ title: `${h.temple} Visit`, status: 'Completed', date: new Date(h.date).toLocaleDateString([], { month: 'short', day: 'numeric' }), icon: MapPin })),
           ...(tickets || []).map(t => ({ title: `${t.temple} ${t.type}`, status: 'Upcoming', date: new Date(t.date).toLocaleDateString([], { month: 'short', day: 'numeric' }), icon: Target }))
        ];
        setMilestones(combined.slice(0, 10)); // Top 10
     } catch (e) {
        console.error("Failed to fetch Sadhana data:", e);
     } finally {
        setLoading(false);
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[7000] bg-white/80 backdrop-blur-3xl flex items-center justify-center p-8" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-[3.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-200 flex flex-col"
      >
        {/* HEADER */}
        <div className="bg-white p-8 flex items-center justify-between border-b border-slate-100 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-indigo-50 rounded-[1.5rem] flex items-center justify-center border border-indigo-100 shadow-xl">
              <Star size={32} className="text-indigo-600 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-black text-indigo-600 uppercase tracking-[0.5em] mb-1">Personalization Engine v1.0</div>
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">Spiritual Tracker</h2>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-90 relative z-10 text-slate-400 shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-10 space-y-8 overflow-y-auto sacred-scrollbar">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 size={40} className="text-indigo-600 animate-spin" />
                <span className="text-[12px] font-black text-slate-400 uppercase tracking-widest">Synthesizing Sadhana...</span>
             </div>
          ) : (
             <>
                {/* STATS GRID */}
                <div className="grid grid-cols-4 gap-4">
                   <StatCard icon={Calendar} label="Visits" value={stats.visits} color="text-indigo-600" />
                   <StatCard icon={Zap} label="Rituals" value={stats.rituals} color="text-amber-600" />
                   <StatCard icon={Award} label="Level" value={stats.level} color="text-purple-600" />
                   <StatCard icon={Clock} label="Streak" value={`${stats.streak}d`} color="text-emerald-600" />
                </div>

                {/* PROGRESS RING SECTION */}
                <div className="bg-slate-50/50 rounded-[2.5rem] p-8 border border-slate-100 flex items-center gap-10 relative overflow-hidden group shadow-sm">
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                   <div className="relative">
                      <svg className="w-32 h-32 transform -rotate-90">
                         <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                         <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364.4} strokeDashoffset={364.4 * (1 - (stats.visits % 3) / 3)} className="text-indigo-600" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-2xl font-black text-slate-900 font-outfit">{Math.round(((stats.visits % 3) / 3) * 100)}%</span>
                         <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Level {stats.level}</span>
                      </div>
                   </div>
                   <div>
                      <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2 font-outfit">Sadhana Mastery</h4>
                      <p className="text-xs font-bold text-slate-500 leading-relaxed mb-4">
                         You have completed {stats.visits} sacred missions. {3 - (stats.visits % 3)} more visits to reach Level {stats.level + 1}.
                      </p>
                      <button className="flex items-center gap-2 text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:translate-x-2 transition-transform">
                         View Suggestions <ChevronRight size={14} />
                      </button>
                   </div>
                </div>

                {/* MILESTONES */}
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6">Mission Log & Milestones</p>
                   <div className="space-y-3 pb-4">
                    <AnimatePresence>
                    {milestones.length === 0 ? (
                       <div className="text-center py-10 bg-slate-50 rounded-3xl text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-100">No sacred missions logged yet.</div>
                    ) : milestones.map((m, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between p-6 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 hover:border-indigo-500/20 transition-all group shadow-sm hover:shadow-md"
                      >
                        <div className="flex items-center gap-5">
                          <div className={`p-3 rounded-xl transition-all group-hover:scale-110 ${m.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                            <m.icon size={18} />
                          </div>
                          <div>
                            <div className="text-sm font-black text-slate-900 tracking-wide group-hover:text-indigo-600 transition-colors">{m.title}</div>
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{m.date}</div>
                          </div>
                        </div>
                        <span className={`text-[9px] font-black px-4 py-1 rounded-full uppercase tracking-tighter transition-all ${m.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:bg-emerald-100' : 'bg-slate-100 text-slate-400'}`}>{m.status}</span>
                      </motion.div>
                    ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* AI SUGGESTION BOX */}
                <div className="p-8 rounded-[2.5rem] bg-indigo-50 border border-indigo-100 relative overflow-hidden group shadow-sm">
                   <div className="absolute right-6 top-6 opacity-5 group-hover:opacity-10 transition-opacity"><ScrollText size={60} className="text-indigo-600" /></div>
                   <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em] mb-3">AI Ritual Counselor</p>
                   <p className="text-sm font-bold text-slate-700 leading-relaxed italic">
                     {stats.visits > 0 ? `"Your spiritual journey is intensifying. Given your recent visit to ${milestones[0]?.title}, I recommend a silent meditation at a nearby Shiva shrine."` : `"Start your journey by visiting a nearby temple. I will track your progress and suggest specialized rituals."`}
                   </p>
                </div>
             </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-slate-50/50 border border-slate-100 rounded-3xl p-5 flex flex-col items-center gap-2 shadow-sm">
    <Icon size={16} className={color} />
    <div className="text-xl font-black text-slate-900 font-outfit">{value}</div>
    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</div>
  </div>
);

export default SpiritualTracker;
