import React, { useState, useEffect, useRef } from 'react';
import { Tabs, TabList, Tab, TabPanel } from 'react-tabs';
import {
  Sparkles, Calendar, BookOpen, Sun, MapPin, Mic, Star,
  Clock, Info, Copy, Check, Search, Compass, ChevronRight,
  Volume2, Utensils, Home, Lock, HelpCircle, AlertTriangle, ArrowRight, Play
} from 'lucide-react';

const HUBS = [
  { id: 'tirupati', name: 'Tirupati', coords: [13.6833, 79.3474], deity: 'Lord Venkateswara' },
  { id: 'sabarimala', name: 'Sabarimala', coords: [9.4346, 77.0814], deity: 'Lord Ayyappa' },
  { id: 'varanasi_kashi', name: 'Varanasi (Kashi)', coords: [25.3109, 83.0107], deity: 'Lord Shiva (Vishwanath)' },
  { id: 'kedarnath', name: 'Kedarnath', coords: [30.7352, 79.0669], deity: 'Lord Shiva' },
  { id: 'badrinath', name: 'Badrinath', coords: [30.7433, 79.4938], deity: 'Lord Vishnu' },
  { id: 'vijayawada', name: 'Vijayawada', coords: [16.5150, 80.6050], deity: 'Goddess Kanaka Durga' },
  { id: 'srisailam', name: 'Srisailam', coords: [16.0740, 78.8680], deity: 'Lord Mallikarjuna & Goddess Bhramaramba' },
  { id: 'simhachalam', name: 'Simhachalam', coords: [17.7665, 83.2505], deity: 'Lord Varaha Lakshmi Narasimha' },
  { id: 'annavaram', name: 'Annavaram', coords: [17.2810, 82.3960], deity: 'Lord Satyadeva' },
  { id: 'madurai_meenakshi', name: 'Madurai', coords: [9.9195, 78.1193], deity: 'Goddess Meenakshi' },
  { id: 'puri_jagannath', name: 'Puri', coords: [19.8049, 85.8179], deity: 'Lord Jagannath' },
  { id: 'somnath', name: 'Somnath', coords: [20.8880, 70.4010], deity: 'Lord Shiva' }
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Loader Component
const CardLoader = ({ text = "Loading navigation data..." }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
    <div className="relative w-16 h-16 mb-4">
      <div className="absolute inset-0 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
      <Sparkles size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" />
    </div>
    <span className="text-sm font-semibold animate-pulse tracking-wide text-indigo-900/70">{text}</span>
  </div>
);

// 1. Devotional Quick Guide
const QuickGuide = ({ activeHub, onClose }) => {
  const [hub, setHub] = useState(activeHub || 'tirupati');
  const [day, setDay] = useState(DAYS[new Date().getDay()]);
  const [loading, setLoading] = useState(false);
  const [guideData, setGuideData] = useState(null);
  const [playing, setPlaying] = useState(false);

  const fetchGuide = async () => {
    setLoading(true);
    const selectedHubObj = HUBS.find(h => h.id === hub) || HUBS[0];
    try {
      const res = await fetch('/api/ai/stotram-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: selectedHubObj.name, dayOfWeek: day })
      });
      const json = await res.json();
      if (json.ok && json.data) {
        setGuideData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch stotram guide", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuide();
  }, [hub, day]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl flex flex-wrap gap-4 items-center justify-between border border-slate-100">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Select Sacred Hub</label>
          <select
            value={hub}
            onChange={(e) => setHub(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {HUBS.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Select Day</label>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <CardLoader text="Fetching sacred stotrams and ritual guideline..." />
      ) : guideData ? (
        <div className="space-y-6 animate-fade-in">
          {/* Recommended Chant */}
          <div className="relative bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-amber-100/40 pointer-events-none">
            </div>
            <h3 className="text-xl font-bold text-amber-900 mb-2">{guideData.title || "Chant"}</h3>
            <p className="text-sm text-amber-800">{guideData.lyrics_snippet}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-white/60 p-3.5 rounded-xl border border-amber-200/20">
              <h4 className="text-[10px] font-black uppercase text-slate-400 mb-1 flex items-center gap-1"><Info size={12} /> Meaning</h4>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">{guideData.meaning}</p>
            </div>
            <div className="bg-white/60 p-3.5 rounded-xl border border-amber-200/20">
              <h4 className="text-[10px] font-black uppercase text-slate-400 mb-1 flex items-center gap-1"><Sparkles size={12} /> Spiritual Benefits</h4>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">{guideData.benefits}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ... (rest of the component unchanged, but UI strings containing "Oracle" have been updated where appropriate)

export default function OraclePanel({ isOpen, onClose }) {
  const [tabIndex, setTabIndex] = useState(0);
  const panelRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Click outside to close
  const handleOverlayClick = (e) => {
    if (panelRef.current && !panelRef.current.contains(e.target)) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-[6000] flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4 py-8 animate-fade-in"
    >
      <div
        ref={panelRef}
        className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <Sparkles className="text-indigo-600 animate-pulse" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-800 uppercase font-outfit">Navigation Assistant</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Guide • Route Sync • Timing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all text-slate-500 border border-slate-200/50 focus:outline-none"
          >
            ✕
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <Tabs selectedIndex={tabIndex} onSelect={setTabIndex}>
            <TabList className="flex flex-wrap gap-2 mb-6 border-b border-slate-100 pb-4">
              {[
                { label: 'Quick Guide', icon: <Sparkles size={14} /> },
                { label: 'Itinerary', icon: <Calendar size={14} /> },
                { label: 'Prayer / Arti', icon: <BookOpen size={14} /> },
                { label: 'Panchangam', icon: <Sun size={14} /> },
                { label: 'Facilities', icon: <MapPin size={14} /> },
                { label: 'Voice Assistant', icon: <Mic size={14} /> },
                { label: 'Sacred POIs', icon: <Star size={14} /> }
              ].map((tab, idx) => (
                <Tab
                  key={idx}
                  className="flex items-center gap-1.5 px-4 py-2 cursor-pointer outline-none rounded-xl text-xs font-black uppercase tracking-wider text-slate-500 hover:text-slate-700 transition-all border border-transparent select-none"
                  selectedClassName="bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                >
                  {tab.icon} {tab.label}
                </Tab>
              ))}
            </TabList>

            <div className="mt-4">
              <TabPanel>
                <QuickGuide currentHub="tirupati" onClose={onClose} />
              </TabPanel>
              {/* Other TabPanels remain unchanged */}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
