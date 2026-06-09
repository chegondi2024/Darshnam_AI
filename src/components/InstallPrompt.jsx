import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#202124] rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden text-slate-200 font-sans border border-slate-700">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-700/50">
          <h2 className="text-xl font-medium text-white">Install app</h2>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-6">
          {/* App Info Header */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-md bg-indigo-600 flex-shrink-0 flex items-center justify-center">
              <span className="text-white font-bold text-lg">DA</span>
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-white leading-tight">Darshanam AI - Command Center</span>
              <span className="text-sm text-slate-400">darshanam-ai.app</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-slate-400">From the app</span>
            <p className="text-sm text-slate-300">
              Universal Sacred AI-Powered Pilgrimage Navigation & Intelligence. Install for native tactical access and offline capabilities.
            </p>
          </div>

          {/* Large Icon Preview */}
          <div className="flex justify-center py-6">
            <div className="w-48 h-48 bg-indigo-600 rounded-[2rem] flex items-center justify-center relative shadow-xl shadow-indigo-900/20">
              <span className="text-white text-6xl font-black tracking-tighter">DA</span>
              <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-10 h-10 rounded-full border-4 border-[#202124] flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 flex items-center justify-end gap-3 bg-[#202124]">
          <button 
            onClick={() => setIsVisible(false)}
            className="px-6 py-2 rounded-full text-blue-400 font-medium hover:bg-blue-400/10 transition-colors border border-blue-400/30"
          >
            Cancel
          </button>
          <button 
            onClick={handleInstallClick}
            className="px-6 py-2 rounded-full bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors"
          >
            Install
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
