import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Calendar, Activity, BookOpen, Utensils, Camera, X } from 'lucide-react';

const TOOLS = [
  {
    id: 'forecaster',
    title: 'Darshan Forecaster',
    desc: 'Predictive crowd intelligence and wait times',
    icon: <Activity size={24} />,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'planner',
    title: 'Pilgrim Planner',
    desc: 'Smart itinerary generation for your group',
    icon: <Calendar size={24} />,
    color: 'from-orange-500 to-rose-500'
  },
  {
    id: 'historian',
    title: 'Temple Historian',
    desc: 'Audio-visual mythology and temple history',
    icon: <BookOpen size={24} />,
    color: 'from-purple-500 to-indigo-500'
  },
  {
    id: 'bhog',
    title: 'Bhog Advisor',
    desc: 'Personalized sacred offerings and timings',
    icon: <Utensils size={24} />,
    color: 'from-amber-500 to-yellow-500'
  },
  {
    id: 'vision',
    title: 'GeoVision Lens',
    desc: 'AR Scanner for deities and landmarks',
    icon: <Camera size={24} />,
    color: 'from-emerald-500 to-teal-500'
  }
];

export default function SpiritualAIToolkit({ isOpen, onClose, onSelectFeature }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[25000] flex items-center justify-center p-4 sm:p-8 font-outfit">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-4xl bg-white/90 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_0_50px_rgba(79,70,229,0.15)] border border-white/50 overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-indigo-50 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 to-transparent">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                  <Sparkles size={28} className="animate-pulse" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">Spiritual AI Toolkit</h2>
                  <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest mt-1">Intelligence at your fingertips</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-12 h-12 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-400 hover:text-rose-500 flex items-center justify-center transition-all"
              >
                <X size={24} />
              </button>
            </div>

            {/* Grid */}
            <div className="p-8 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TOOLS.map((tool, i) => (
                  <motion.button
                    key={tool.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => {
                      onSelectFeature(tool.id);
                      onClose();
                    }}
                    className="group relative text-left bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                  >
                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${tool.color} opacity-5 rounded-bl-full transition-transform group-hover:scale-150`} />
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tool.color} text-white flex items-center justify-center shadow-md mb-4`}>
                      {tool.icon}
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{tool.title}</h3>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">{tool.desc}</p>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
