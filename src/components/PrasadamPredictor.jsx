import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, TrendingUp, Zap, AlertCircle, CheckCircle2, Package, Cpu } from 'lucide-react';

const PrasadamPredictor = ({ metrics }) => {
  if (!metrics || !metrics.prediction) return null;

  const { prediction } = metrics;
  const { predicted_demand, readiness_percent, current_stock, recommendation, confidence } = prediction;

  const isLowStock = readiness_percent < 40;
  const isHighDemand = predicted_demand > 80000;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 bg-white/80 backdrop-blur-3xl border border-slate-200 rounded-[3rem] shadow-xl relative overflow-hidden group select-none"
    >
      {/* GRID DECORATION */}
      <div className="absolute inset-0 living-grid-light opacity-[0.03] pointer-events-none" />
      
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        <ShoppingBag size={80} className="text-amber-600 -rotate-12" />
      </div>

      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex flex-col">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-50 rounded-xl border border-amber-100">
               <Zap size={16} className="text-amber-600 animate-pulse" />
            </div>
            <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em]">Prasadam Mission Intel</h3>
          </div>
          <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">
            Laddu Demand Forecast
          </h4>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm backdrop-blur-md ${
          isLowStock ? 'bg-red-50 text-red-600 border-red-100 animate-pulse' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
        }`}>
          {isLowStock ? 'Stock Alert' : 'Stock Optimal'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 relative z-10 mb-8">
        <div className="bg-slate-50/50 backdrop-blur-md p-5 rounded-3xl border border-slate-100 hover:border-amber-500/30 transition-all group/stat">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={14} className="text-amber-600 group-hover/stat:scale-110 transition-transform" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Predicted Demand</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tighter font-mono">
            {predicted_demand.toLocaleString()}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Units / Cycle</div>
        </div>

        <div className="bg-slate-50/50 backdrop-blur-md p-5 rounded-3xl border border-slate-100 hover:border-orange-500/30 transition-all group/stat">
          <div className="flex items-center gap-2 mb-3">
            <Package size={14} className="text-orange-600 group-hover/stat:scale-110 transition-transform" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Live Stock</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tighter font-mono">
            {current_stock.toLocaleString()}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Laddus in Hub</div>
        </div>
      </div>

      <div className="bg-slate-50/50 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-100 mb-8 relative z-10 shadow-inner">
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grid Readiness Matrix</span>
          <span className={`text-[12px] font-black font-mono ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>{readiness_percent}%</span>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${readiness_percent}%` }}
            transition={{ duration: 2, ease: "easeOut" }}
            className={`h-full ${isLowStock ? 'bg-red-500' : 'bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-500'} shadow-sm`}
          />
        </div>
      </div>

      <div className={`flex flex-col gap-4 p-6 rounded-[2.5rem] border relative z-10 transition-all ${
        isLowStock ? 'bg-red-50/50 border-red-100 shadow-sm' : 'bg-emerald-50/50 border-emerald-100'
      }`}>
        <div className="flex items-start gap-5">
          <div className={`shrink-0 p-3 rounded-2xl shadow-sm ${isLowStock ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
            {isLowStock ? <AlertCircle size={22} className="animate-bounce" /> : <CheckCircle2 size={22} />}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={`text-[10px] font-black uppercase tracking-widest ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>
              Mission Mandate
            </span>
            <p className="text-[12px] font-bold text-slate-700 leading-relaxed font-outfit">
              {recommendation}
            </p>
          </div>
        </div>

        {prediction.tactical_actions && prediction.tactical_actions.length > 0 && (
          <div className="flex flex-col gap-2 mt-2 pt-4 border-t border-slate-100">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Tactical Actions</span>
            {prediction.tactical_actions.map((action, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-1 h-1 rounded-full ${action.includes('URGENT') || action.includes('MANDATORY') ? 'bg-red-500 animate-pulse' : 'bg-amber-600'}`} />
                <span className="text-[11px] font-medium text-slate-500 font-outfit">{action}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between px-3">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">Confidence Core: {Math.round(confidence * 100)}%</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
           <Cpu size={12} />
           <span className="text-[8px] font-black uppercase tracking-widest leading-none">Neural_Sync_Active</span>
        </div>
      </div>
    </motion.div>
  );
};

export default PrasadamPredictor;
