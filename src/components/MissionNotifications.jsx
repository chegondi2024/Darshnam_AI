import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Bell, X, Shield, Zap, Info, ChevronRight } from 'lucide-react';

const MissionNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  // Listen for custom "SOS_BROADCAST" or "COMMUNITY_ALERT" events
  useEffect(() => {
    const handleSOS = (e) => {
      const { detail } = e;
      addNotification({
        id: Date.now(),
        type: 'CRITICAL',
        title: 'EMERGENCY SOS BROADCAST',
        message: `${detail.category.toUpperCase()} reported in ${detail.sector.toUpperCase()}. Case ID: ${detail.id}`,
        icon: AlertTriangle,
        color: 'bg-red-600',
        glow: 'shadow-[0_0_30px_rgba(220,38,38,0.4)]'
      });
    };

    const handleCommunityAlert = (e) => {
      const { detail } = e;
      if (detail.aura === 'Mission Alert') {
        addNotification({
          id: Date.now(),
          type: 'ALERT',
          title: 'MISSION ALERT',
          message: `${detail.user}: ${detail.content}`,
          icon: Zap,
          color: 'bg-yellow-600',
          glow: 'shadow-[0_0_30px_rgba(202,138,4,0.4)]'
        });
      }
    };

    window.addEventListener('SOS_BROADCAST', handleSOS);
    window.addEventListener('COMMUNITY_ALERT', handleCommunityAlert);
    
    return () => {
      window.removeEventListener('SOS_BROADCAST', handleSOS);
      window.removeEventListener('COMMUNITY_ALERT', handleCommunityAlert);
    };
  }, []);

  const addNotification = (notif) => {
    setNotifications(prev => [notif, ...prev]);
    // Auto-remove after 8 seconds
    setTimeout(() => {
      removeNotification(notif.id);
    }, 8000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-20 right-8 z-[10000] flex flex-col gap-4 pointer-events-none w-full max-w-sm">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ x: 400, opacity: 0, scale: 0.8 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 400, opacity: 0, scale: 0.8 }}
            className={`pointer-events-auto relative overflow-hidden p-6 rounded-[2rem] border border-white/20 text-white ${n.color} ${n.glow} flex gap-4 items-start shadow-2xl`}
          >
            <div className="shrink-0 p-3 bg-white/20 rounded-2xl border border-white/30 backdrop-blur-md">
              <n.icon size={20} className="animate-pulse" />
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">{n.title}</span>
                <button onClick={() => removeNotification(n.id)} className="opacity-40 hover:opacity-100 transition-opacity">
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs font-black uppercase tracking-tight leading-relaxed font-outfit">
                {n.message}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: '100%' }}
                    animate={{ width: 0 }}
                    transition={{ duration: 8, ease: 'linear' }}
                    className="h-full bg-white"
                  />
                </div>
                <span className="text-[8px] font-black opacity-60">AUTO-DISMISS</span>
              </div>
            </div>

            {/* DECORATIVE ELEMENTS */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default MissionNotifications;
