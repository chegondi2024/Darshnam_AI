import React from 'react';
import { LayoutDashboard, Map as MapIcon, Calendar, Activity, ScrollText, LayoutGrid, Users, Zap, User, Database, AlertTriangle, MessageCircle, Sparkles, HelpCircle } from 'lucide-react';

export default function NavDock({ state, setters }) {
  const dockItems = [
    { id: 'intel',    icon: <LayoutDashboard size={18} />, label: 'Intel',    active: state.showIntelligence,      toggle: () => setters.setShowIntelligence(!state.showIntelligence) },
    { id: 'grid',     icon: <MapIcon size={18} />,         label: 'Grid',     active: state.isMapVisible,          toggle: () => setters.setIsMapVisible(!state.isMapVisible) },
    { id: 'plan',     icon: <Calendar size={18} />,        label: 'Plan',     active: state.showPlanner,           toggle: () => setters.setShowPlanner(!state.showPlanner) },
    { id: 'forecast', icon: <Activity size={18} />,        label: 'Forecast', active: state.showForecaster,        toggle: () => setters.setShowForecaster(!state.showForecaster) },
    { id: 'aihub',    icon: <Sparkles size={18} />,        label: 'AI Hub',   active: state.isAiToolkitOpen,       toggle: () => setters.setIsAiToolkitOpen(!state.isAiToolkitOpen), highlight: true },
    { id: 'chat',     icon: <MessageCircle size={18} />,   label: 'AI Chat',  active: state.isChatOpen,            toggle: () => setters.setIsChatOpen(!state.isChatOpen) },
    { id: 'logs',     icon: <ScrollText size={18} />,      label: 'Logs',     active: state.showLogs,              toggle: () => setters.setShowLogs(!state.showLogs) },
    { id: 'global',   icon: <LayoutGrid size={18} />,      label: 'Global',   active: state.showGlobalTelemetry,   toggle: () => setters.setShowGlobalTelemetry(!state.showGlobalTelemetry) },
    { id: 'connect',  icon: <Users size={18} />,           label: 'Connect',  active: state.showCommunity,         toggle: () => setters.setShowCommunity(!state.showCommunity) },
    { id: 'sadhana',  icon: <Zap size={18} />,             label: 'Sadhana',  active: state.showTracker,           toggle: () => setters.setShowTracker(!state.showTracker) },
    { id: 'explore',  icon: <MapIcon size={18} />,         label: 'Explore',  active: state.showDiscovery,         toggle: () => setters.setShowDiscovery(!state.showDiscovery) },
    { id: 'passport', icon: <User size={18} />,            label: 'Identity', active: state.showPassport,          toggle: () => setters.setShowPassport(!state.showPassport) },
    { id: 'found',    icon: <Database size={18} />,        label: 'Found',    active: state.showLostFound,         toggle: () => setters.setShowLostFound(!state.showLostFound) },
    { id: 'help',     icon: <HelpCircle size={18} />,      label: 'Guide',    active: state.showGuide,             toggle: () => setters.setShowGuide(!state.showGuide) },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[20000] hidden md:flex items-center gap-1.5 p-2.5 sacred-dock rounded-[2rem]">
      {/* Home Logo Button */}
      <div 
        onClick={() => setters.setActiveSector(null)} 
        className="w-11 h-11 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-[1.25rem] flex items-center justify-center shadow-md cursor-pointer hover:scale-110 hover:shadow-[0_4px_20px_rgba(255,127,0,0.25)] transition-all duration-300 mr-1"
        title="Home — Darshanam AI"
      >
        <img src="/branding.png" alt="Logo" className="w-7 h-7 object-contain" />
      </div>

      <div className="w-px h-7 bg-gradient-to-b from-transparent via-amber-200 to-transparent mx-0.5" />

      {dockItems.map(item => (
        <button
          key={item.id}
          onClick={item.toggle}
          title={item.label}
          className={`relative group flex items-center justify-center w-11 h-11 rounded-[1.25rem] transition-all duration-300 hover:-translate-y-2 hover:shadow-lg ${
            item.active
              ? 'sacred-dock-btn-active'
              : item.highlight
                ? 'sacred-dock-btn-highlight hover:shadow-[0_6px_20px_rgba(255,127,0,0.3)]'
                : 'bg-white/80 text-slate-500 border border-slate-100 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
          }`}
        >
          {item.icon}

          {/* Active indicator dot */}
          {item.active && (
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(255,127,0,0.8)]" />
          )}

          {/* Tooltip */}
          <span className="absolute -top-11 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl pointer-events-none whitespace-nowrap shadow-xl">
            {item.label}
            <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
          </span>
        </button>
      ))}

      <div className="w-px h-7 bg-gradient-to-b from-transparent via-amber-200 to-transparent mx-0.5" />

      {/* SOS Emergency */}
      <button
        onClick={() => setters.setShowEmergency(true)}
        title="SOS Emergency"
        className={`relative group flex items-center justify-center w-11 h-11 rounded-[1.25rem] transition-all duration-300 hover:-translate-y-2 border ml-1 ${
          state.showEmergency
            ? 'bg-red-500 text-white border-red-400 shadow-[0_4px_20px_rgba(239,68,68,0.45)]'
            : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-500 hover:text-white hover:border-red-400 hover:shadow-[0_6px_20px_rgba(239,68,68,0.40)]'
        }`}
      >
        <AlertTriangle size={18} className={state.showEmergency ? 'animate-pulse' : ''} />
        <span className="absolute -top-11 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-red-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl pointer-events-none whitespace-nowrap shadow-xl">
          SOS
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-red-700" />
        </span>
      </button>
    </div>
  );
}

