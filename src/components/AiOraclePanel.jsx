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
const CardLoader = ({ text = "Consulting the Oracle..." }) => (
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
        <CardLoader text="Fetching Sacred Stotrams and Ritual Guideline..." />
      ) : guideData ? (
        <div className="space-y-6 animate-fade-in">
          {/* Recommended Chant */}
          <div className="relative bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 text-amber-100/40 pointer-events-none">
              <BookOpen size={160} />
            </div>
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full uppercase mb-3">
                <Sparkles size={10} /> Auspicious Daily Chant
              </span>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{guideData.recommended_stotram}</h3>
              <p className="text-xs text-amber-800 font-medium mt-1">Dedicated to: <span className="font-bold">{guideData.deity || 'Deity'}</span> • Auspicious for {day}</p>
              
              <div className="mt-4 bg-white/75 backdrop-blur-sm p-4 rounded-xl border border-amber-200/30">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black uppercase text-slate-400">Sanskrit / Transliteration Snippet</span>
                  <button 
                    onClick={() => {
                      setPlaying(!playing);
                      setTimeout(() => setPlaying(false), 5000);
                    }} 
                    className="flex items-center gap-1 text-xs text-amber-700 font-bold hover:underline"
                  >
                    <Play size={12} className={playing ? 'animate-ping' : ''} /> {playing ? 'Chanting...' : 'Listen Playback'}
                  </button>
                </div>
                <p className="font-serif text-lg leading-relaxed text-slate-800 font-semibold whitespace-pre-line italic text-center p-3">
                  {guideData.lyrics_snippet || "Please refer to standard sources."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="bg-white/60 p-3.5 rounded-xl border border-amber-200/20">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 mb-1 flex items-center gap-1"><Info size={12} /> Divine Meaning</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{guideData.meaning}</p>
                </div>
                <div className="bg-white/60 p-3.5 rounded-xl border border-amber-200/20">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 mb-1 flex items-center gap-1"><Sparkles size={12} /> Spiritual Benefits</h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{guideData.benefits}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Ritual Guideline */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Compass className="text-indigo-600" /> Essential Ritual & Dress Code Guideline
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <h4 className="font-bold text-sm text-indigo-900 mb-1">1. Preparation</h4>
                <p className="text-xs text-indigo-800 leading-relaxed">Ensure physical cleanliness. Traditional baths at temple tanks (where applicable) are recommended. Abstain from heavy meals before primary darshan.</p>
              </div>
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <h4 className="font-bold text-sm text-indigo-900 mb-1">2. Sacred Attire</h4>
                <p className="text-xs text-indigo-800 leading-relaxed">Strict adherence: Men in Dhoti/Uttareeyam or Pyjamas. Women in Saree, Half-saree, or Chudidhar with Dupatta. Western wear/jeans is highly discouraged.</p>
              </div>
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <h4 className="font-bold text-sm text-indigo-900 mb-1">3. Temple Protocols</h4>
                <p className="text-xs text-indigo-800 leading-relaxed">Perform circumambulation (Pradakshina) in a clockwise direction. Receive the holy Teertham and Prasadam with your right hand folded over the left.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-slate-500 text-sm">Failed to generate ritual guide. Please try again.</div>
      )}
    </div>
  );
};

// 2. Personalized Itinerary Planner
const ItineraryPlanner = ({ activeHub, onClose }) => {
  const [hub, setHub] = useState(activeHub || 'tirupati');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [pilgrims, setPilgrims] = useState(2);
  const [days, setDays] = useState(1);
  const [services, setServices] = useState(['darshan', 'prasadam']);
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState(null);

  const toggleService = (srv) => {
    if (services.includes(srv)) {
      setServices(services.filter(s => s !== srv));
    } else {
      setServices([...services, srv]);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hub: hub,
          pilgrims_count: pilgrims,
          travel_date: date,
          services: services,
          days: days
        })
      });
      const json = await res.json();
      if (json.ok && json.data) {
        setItinerary(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Input Container */}
      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase block mb-1">Destined Hub</label>
          <select 
            value={hub} 
            onChange={(e) => setHub(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none"
          >
            {HUBS.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase block mb-1">Travel Date</label>
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase block mb-1">Pilgrim Count</label>
          <input 
            type="number" 
            min="1" 
            max="25"
            value={pilgrims}
            onChange={(e) => setPilgrims(parseInt(e.target.value))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase block mb-1">Itinerary Scope</label>
          <select 
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none"
          >
            <option value="1">1 Day (Express)</option>
            <option value="2">2 Days (Standard)</option>
            <option value="3">3 Days (Extended)</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase block mb-2">Sacred Services to Integrate</label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'darshan', label: 'Primary Darshan' },
              { id: 'prasadam', label: 'Prasadam collection' },
              { id: 'sightseeing', label: 'Local sight seeing' },
              { id: 'accommodation', label: 'Dorm/Lodge check-in' }
            ].map(srv => (
              <button 
                key={srv.id}
                type="button"
                onClick={() => toggleService(srv.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${services.includes(srv.id) ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200'}`}
              >
                {srv.label}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-1">
          <button 
            onClick={handleGenerate}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-xs font-black uppercase tracking-wider py-2.5 rounded-lg transition-all shadow-md flex items-center justify-center gap-1.5"
          >
            <Sparkles size={14} /> Plan Journey
          </button>
        </div>
      </div>

      {loading ? (
        <CardLoader text="Architecting your spiritual journey with optimal schedules..." />
      ) : itinerary ? (
        <div className="space-y-6 animate-fade-in">
          {/* Main timeline */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
              <Calendar className="text-indigo-600" /> Generated Plan Timeline ({days} Day)
            </h3>
            
            <div className="relative border-l-2 border-indigo-100 ml-4 pl-6 space-y-8">
              {itinerary.itinerary && itinerary.itinerary.map((step, idx) => (
                <div key={idx} className="relative group">
                  {/* Point icon indicator */}
                  <div className="absolute -left-[35px] top-0 bg-indigo-50 border-2 border-indigo-600 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase tracking-wider">{step.time}</span>
                      <h4 className="text-sm font-black text-slate-800">{step.activity}</h4>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Auxiliary advice grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-amber-50/50 border border-amber-200/50 rounded-2xl p-5">
              <h4 className="text-xs font-black text-amber-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Info size={14} /> Journey Pro Tips
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {itinerary.pro_tips && itinerary.pro_tips.map((tip, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <span className="text-amber-500 font-bold mt-0.5">•</span>
                    <span className="font-semibold leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-indigo-50/30 border border-indigo-200/30 rounded-2xl p-5">
              <h4 className="text-xs font-black text-indigo-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Compass size={14} /> Essential Items List
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {itinerary.essential_items && itinerary.essential_items.map((item, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <Check size={12} className="text-indigo-600 mt-0.5" />
                    <span className="font-semibold leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
          <Calendar size={48} className="mx-auto text-slate-300 mb-2" />
          <h4 className="text-sm font-bold text-slate-700">No Journey Plan Generated Yet</h4>
          <p className="text-xs text-slate-400 mt-1">Configure parameters above and click "Plan Journey" to fetch an AI recommended plan.</p>
        </div>
      )}
    </div>
  );
};

// 3. Prayer/Arti Generator
const PrayerGenerator = () => {
  const [deity, setDeity] = useState('Lord Venkateswara');
  const [tone, setTone] = useState('Devotional');
  const [length, setLength] = useState('Medium');
  const [lang, setLang] = useState('Sanskrit');
  const [loading, setLoading] = useState(false);
  const [prayer, setPrayer] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setCopied(false);
    try {
      const selectedHub = HUBS.find(h => deity.toLowerCase().includes(h.name.toLowerCase()))?.name || "Temple";
      const experiencePrompt = `Generate a custom, spiritually elevating ${length} prayer / arti dedicated to ${deity} in ${lang}. Tone: ${tone}. Include transliteration and meaning.`;
      
      const res = await fetch('/api/ai/generate-memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experience: experiencePrompt, hub: selectedHub, lang, tone, deity, length })
      });
      const json = await res.json();
      if (json.ok && json.data) {
        setPrayer(json.data.memory);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!prayer) return;
    navigator.clipboard.writeText(prayer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Target Deity</label>
          <input 
            type="text" 
            value={deity}
            onChange={(e) => setDeity(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
            placeholder="e.g. Lord Venkateswara"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Tone Style</label>
          <select 
            value={tone} 
            onChange={(e) => setTone(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none w-32"
          >
            <option>Devotional</option>
            <option>Peaceful</option>
            <option>Traditional</option>
            <option>Energizing</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Lyrics Length</label>
          <select 
            value={length} 
            onChange={(e) => setLength(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none w-28"
          >
            <option>Short (4 lines)</option>
            <option>Medium (8 lines)</option>
            <option>Long (Full Chant)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Language</label>
          <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none w-32"
          >
            <option>Sanskrit</option>
            <option>Hindi</option>
            <option>Telugu</option>
            <option>English</option>
          </select>
        </div>
        <button 
          onClick={handleGenerate}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs uppercase tracking-wider py-2.5 px-5 rounded-lg shadow-md transition-all self-end flex items-center gap-1"
        >
          <Sparkles size={14} /> Generate
        </button>
      </div>

      {loading ? (
        <CardLoader text="Chanting sacred syllables and compiling your customized prayer..." />
      ) : prayer ? (
        <div className="bg-amber-50/30 border border-amber-200/50 rounded-2xl p-6 relative animate-fade-in shadow-inner">
          <div className="absolute top-4 right-4 flex gap-2">
            <button 
              onClick={copyToClipboard}
              className="bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-lg p-2 text-xs font-semibold flex items-center gap-1 shadow-sm transition-all"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          
          <div className="max-w-2xl mx-auto space-y-4 pt-4">
            <h4 className="text-center font-serif text-lg font-bold text-amber-800">
              🪔 Divine Offering to {deity}
            </h4>
            <p className="font-serif text-slate-800 leading-loose whitespace-pre-line text-center text-lg italic tracking-wide select-all font-semibold">
              {prayer}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
          <BookOpen size={48} className="mx-auto text-slate-300 mb-2" />
          <h4 className="text-sm font-bold text-slate-700">No Custom Prayer Generated</h4>
          <p className="text-xs text-slate-400 mt-1">Select deity, tone, and language and click "Generate" to receive a customized stotram/arti.</p>
        </div>
      )}
    </div>
  );
};

// 4. Panchangam & Auspicious Muhurta
const Panchangam = () => {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('Tirupati');
  const [loading, setLoading] = useState(false);
  const [panchangamData, setPanchangamData] = useState(null);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/panchangam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, location })
      });
      const json = await res.json();
      if (json.ok && json.data) {
        setPanchangamData(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [date, location]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl flex flex-wrap gap-4 items-center justify-between border border-slate-100">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Target Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Grid Location</label>
          <input 
            type="text" 
            value={location} 
            onChange={(e) => setLocation(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
            placeholder="e.g. Tirupati"
          />
        </div>
      </div>

      {loading ? (
        <CardLoader text="Calculating Vedic Planetary Alignments & Muhurta..." />
      ) : panchangamData ? (
        <div className="space-y-6 animate-fade-in">
          {/* Main Panchangam Grid */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Sun className="text-amber-500 animate-spin-slow" /> Vedic Calendar (Panchangam)
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-amber-50/30 border border-amber-100 rounded-xl text-center">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Tithi (Moon Phase)</span>
                <p className="text-sm font-black text-slate-800 mt-1">{panchangamData.tithi}</p>
              </div>
              <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl text-center">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Nakshatra (Star)</span>
                <p className="text-sm font-black text-slate-800 mt-1">{panchangamData.nakshatra}</p>
              </div>
              <div className="p-4 bg-emerald-50/30 border border-emerald-100 rounded-xl text-center">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Yoga</span>
                <p className="text-sm font-black text-slate-800 mt-1">{panchangamData.yoga || 'Siddhi'}</p>
              </div>
              <div className="p-4 bg-rose-50/30 border border-rose-100 rounded-xl text-center">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Karana</span>
                <p className="text-sm font-black text-slate-800 mt-1">{panchangamData.karana || 'Bava'}</p>
              </div>
            </div>
          </div>

          {/* Muhurtas and Caution blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Auspicious times */}
            <div className="bg-emerald-50/20 border border-emerald-200/50 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest flex items-center gap-1">
                <Check size={14} className="text-emerald-500" /> Auspicious Muhurtas
              </h4>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Brahma Muhurta</span>
                  <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {panchangamData.auspicious_timings?.brahma_muhurta || '4:00 AM - 4:48 AM'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Amrita Kaalam</span>
                  <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {panchangamData.auspicious_timings?.amrita_kaalam || '2:30 PM - 4:00 PM'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Abhijit Muhurta</span>
                  <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {panchangamData.auspicious_timings?.abhijit_muhurta || '11:45 AM - 12:30 PM'}
                  </span>
                </div>
              </div>
            </div>

            {/* Caution times */}
            <div className="bg-rose-50/20 border border-rose-200/50 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-black text-rose-800 uppercase tracking-widest flex items-center gap-1">
                <AlertTriangle size={14} className="text-rose-500 animate-pulse" /> Caution Muhurtas
              </h4>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Rahu Kaalam</span>
                  <span className="font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                    {panchangamData.caution_timings?.rahu_kaalam || '10:30 AM - 12:00 PM'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-600">Yamagandam</span>
                  <span className="font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                    {panchangamData.caution_timings?.yamagandam || '7:30 AM - 9:00 AM'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Spiritual Significance */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3 items-center">
            <Info className="text-indigo-600 shrink-0" size={18} />
            <p className="text-xs text-slate-700 font-semibold leading-relaxed">
              <span className="font-bold uppercase text-indigo-900 tracking-wider">Planetary Insight:</span> {panchangamData.spiritual_significance || "A highly beneficial day for prayers, meditation, and initiating pilgrimage vows."}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-slate-500 text-sm">Failed to generate Muhurta data. Please retry.</div>
      )}
    </div>
  );
};

// 5. Facility Finder
const FacilityFinder = ({ activeHub, onClose }) => {
  const [hub, setHub] = useState(activeHub || 'tirupati');
  const [type, setType] = useState('prasadam');

  const getFacilities = () => {
    const matchedHub = HUBS.find(h => h.id === hub) || HUBS[0];
    const center = matchedHub.coords;

    // Direct curated data
    if (hub === 'tirupati') {
      if (type === 'prasadam') {
        return [
          { name: "Matrusri Tarigonda Vengamamba Annaprasadam Complex", coords: [13.6845, 79.3468], distance: "120m from main temple", status: "Open • Free meal", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "Srivari Free Laddu Counter", coords: [13.6830, 79.3482], distance: "50m from exit gate", status: "Crowded • 45m wait", statusColor: "text-amber-500 bg-amber-50" },
          { name: "PAC 2 Annaprasadam Hall", coords: [13.6291, 79.4168], distance: "Inside Vishnu Nivasam", status: "Open", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "VQC Food Counters", coords: [13.6825, 79.3450], distance: "Inside VQC-1 & 2", status: "Queue only", statusColor: "text-blue-500 bg-blue-50" },
          { name: "Rambagicha Canteen", coords: [13.6800, 79.3500], distance: "300m from main temple", status: "Open", statusColor: "text-emerald-500 bg-emerald-50" }
        ];
      }
      if (type === 'lodging') {
        return [
          { name: "Srinivasam Pilgrim Center (PAC-1)", coords: [13.6295, 79.4265], distance: "Near Railway Station", status: "Dormitories Free", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "Vishnu Nivasam (PAC-2)", coords: [13.6291, 79.4168], distance: "Opposite Bus Stand", status: "80% Booked", statusColor: "text-amber-500 bg-amber-50" },
          { name: "Madhavam Pilgrim Center (PAC-3)", coords: [13.6300, 79.4200], distance: "Near APSRTC Garage", status: "Available", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "Sri Padmavathi Nilayam (PAC-4)", coords: [13.6320, 79.4150], distance: "Near Tiruchanoor Road", status: "Full", statusColor: "text-red-500 bg-rose-50" },
          { name: "Govindaraja Swamy Choultry (PAC-5)", coords: [13.6350, 79.4220], distance: "Near Railway Station Back", status: "Maintenance", statusColor: "text-slate-500 bg-slate-100" }
        ];
      }
      if (type === 'cloakroom') {
        return [
          { name: "Alipiri Footpath Luggage Counter", coords: [13.6505, 79.4010], distance: "Trek Starting Point", status: "Available", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "Srivari Temple Lockers Block B", coords: [13.6828, 79.3468], distance: "Next to Queue Complex", status: "Full", statusColor: "text-red-500 bg-rose-50" },
          { name: "Rambagicha Bus Stand Lockers", coords: [13.6800, 79.3500], distance: "Near RTC Bus Stand", status: "Available", statusColor: "text-emerald-500 bg-emerald-50" },
          { name: "Srinivasam (PAC-1) Cloak Room", coords: [13.6295, 79.4265], distance: "Ground Floor", status: "Crowded", statusColor: "text-amber-500 bg-amber-50" },
          { name: "VQC-1 Mobile Collection Center", coords: [13.6825, 79.3450], distance: "Entry of VQC", status: "Very Busy", statusColor: "text-amber-500 bg-amber-50" }
        ];
      }
    }

    // Generic realistic builder
    const titles = {
      prasadam: ["Free Anna-prasadam Hall", "Nivedyam Distribution Desk", "Temple Sweet Counter", "Mass Feeding Center", "Annadanam Trust Hall"],
      lodging: ["Pilgrim Rest Lodge (Dharamshala)", "Devotee Guest House", "Vedic Shelter Complex", "Yatri Nivas", "Sewa Ashram"],
      cloakroom: ["Central Safe Cloakroom", "Mobile Locker Counter", "Bag Check Desk", "Main Storage Lockers", "Temporary Luggage Room"],
      toilet: ["Public Restroom Block A", "Clean Toilet Hub", "Comfort Lounge", "Sanitation Block B", "VIP Washrooms"],
      helpdesk: ["Sacred Information Bureau", "Grid Help & Lost Counter", "Pilgrim Service Point", "Medical & Emergency Desk", "Volunteer Guide Post"]
    };
    const currentTitles = titles[type] || titles.prasadam;

    return currentTitles.map((name, idx) => {
      const lat = center[0] + (idx - 1) * 0.0018;
      const lng = center[1] + (idx - 1) * 0.0022;
      return {
        name: `${matchedHub.name} ${name}`,
        coords: [lat, lng],
        distance: `${Math.round(100 + idx * 150)}m from Temple center`,
        status: idx === 0 ? "Normal Flow" : idx === 1 ? "Moderately Busy" : idx === 3 ? "Under Maintenance" : "Available",
        statusColor: idx === 0 ? "text-emerald-500 bg-emerald-50" : idx === 1 ? "text-amber-500 bg-amber-50" : idx === 3 ? "text-slate-500 bg-slate-100" : "text-emerald-500 bg-emerald-50"
      };
    });
  };

  const handleShowOnMap = (fac) => {
    // 1. Close current modal overlay
    onClose();
    
    // 2. Dispatch custom map update command event
    const matchedHub = HUBS.find(h => h.id === hub) || HUBS[0];
    const hubCenter = matchedHub.coords;
    
    window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', {
      detail: {
        map_commands: [
          {
            action: 'set_view',
            center: fac.coords,
            zoom: 16,
            label: fac.name
          },
          {
            action: 'draw_route',
            points: [
              hubCenter,
              fac.coords
            ],
            label: `Path to ${fac.name}`
          }
        ]
      }
    }));
  };

  const facilities = getFacilities();

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl flex flex-wrap gap-4 items-center justify-between border border-slate-100">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Sacred Sector</label>
          <select 
            value={hub} 
            onChange={(e) => setHub(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none w-44"
          >
            {HUBS.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 pt-4">
          {[
            { id: 'prasadam', label: 'Prasadam Halls', icon: <Utensils size={12} /> },
            { id: 'lodging', label: 'Lodging / PAC', icon: <Home size={12} /> },
            { id: 'cloakroom', label: 'Cloakrooms', icon: <Lock size={12} /> },
            { id: 'toilet', label: 'Restrooms', icon: <HelpCircle size={12} /> },
            { id: 'helpdesk', label: 'Help Desks', icon: <Info size={12} /> }
          ].map(btn => (
            <button 
              key={btn.id}
              onClick={() => setType(btn.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border transition-all ${type === btn.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-500 hover:text-slate-700'}`}
            >
              {btn.icon} {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {facilities.map((fac, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-200 transition-all shadow-sm">
            <div>
              <div className="flex justify-between items-start gap-2">
                <h4 className="text-sm font-black text-slate-800 leading-tight">{fac.name}</h4>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 tracking-wider ${fac.statusColor}`}>
                  {fac.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                <MapPin size={12} /> {fac.distance}
              </p>
            </div>
            <button 
              onClick={() => handleShowOnMap(fac)}
              className="mt-4 w-full bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-700 text-xs font-black uppercase tracking-wider py-2 rounded-lg transition-all flex items-center justify-center gap-1"
            >
              <Compass size={12} /> Plot route on map
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 6. Voice Assistant Trigger
const VoiceAssistant = ({ onClose }) => {
  const [speaking, setSpeaking] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');

  const startVoiceRec = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setRecognizedText("Speech recognition API not supported in this browser. Please type commands in the chatbot.");
      return;
    }
    
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setSpeaking(true);
      setRecognizedText("Listening to voice command...");
    };

    recognition.onerror = (e) => {
      console.error(e);
      setSpeaking(false);
      setRecognizedText("Error understanding voice command. Try again.");
    };

    recognition.onend = () => {
      setSpeaking(false);
    };

    recognition.onresult = (event) => {
      const result = event.results[0][0].transcript;
      setRecognizedText(`Command parsed: "${result}"`);
      setTimeout(() => {
        handleTriggerCommand(result);
      }, 1000);
    };

    recognition.start();
  };

  const handleTriggerCommand = (cmdText) => {
    // 1. Close modal
    onClose();
    
    // 2. Fire Chat Open Custom Event
    window.dispatchEvent(new CustomEvent('darshan:open-chat', {
      detail: { query: cmdText, forceOpen: true }
    }));
  };

  return (
    <div className="py-10 flex flex-col items-center justify-center space-y-6">
      <div className="relative">
        {speaking && (
          <>
            <div className="absolute inset-0 bg-indigo-500/20 blur-xl animate-ping rounded-full scale-150" />
            <div className="absolute -inset-4 bg-indigo-500/10 rounded-full animate-pulse scale-125" />
          </>
        )}
        <button 
          onClick={startVoiceRec}
          disabled={speaking}
          className={`w-28 h-28 rounded-full flex items-center justify-center border shadow-xl relative z-10 transition-all ${speaking ? 'bg-rose-500 border-rose-600 text-white animate-pulse' : 'bg-gradient-to-tr from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 border-indigo-600 text-white hover:scale-105 active:scale-95'}`}
        >
          <Mic size={40} className={speaking ? 'animate-bounce' : ''} />
        </button>
      </div>
      
      <div className="text-center space-y-1 max-w-sm">
        <h4 className="font-bold text-slate-800 text-sm">{speaking ? 'Listening...' : 'Tap Mic for Hands-free Query'}</h4>
        <p className="text-xs text-slate-400">Ask wait times, directions, or booking details directly with your voice.</p>
      </div>

      {recognizedText && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 font-semibold animate-fade-in max-w-md text-center">
          {recognizedText}
        </div>
      )}

      {/* Suggested Command Cards */}
      <div className="w-full max-w-xl space-y-3 pt-6 border-t border-slate-100">
        <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Suggested Voice Commands</h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            "Where is the nearest Annaprasadam complex?",
            "What is today's Brahma Muhurta?",
            "Check wait time at Tirupati right now",
            "Plot route to Alipiri entrance gate"
          ].map((cmd, i) => (
            <button 
              key={i}
              onClick={() => handleTriggerCommand(cmd)}
              className="text-left p-3 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs font-semibold text-slate-700 transition-all flex items-center justify-between"
            >
              <span>{cmd}</span>
              <ArrowRight size={12} className="text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// 7. POI Recommendations
const POIRecommendations = ({ activeHub, onClose }) => {
  const [hub, setHub] = useState(activeHub || 'tirupati');

  const getPOIs = () => {
    const list = {
      tirupati: [
        { name: "Srivari Temple Sannidhanam", desc: "The sanctum sanctorum housing the main swayambhu idol of Lord Venkateswara.", timing: "03:00 AM - 11:30 PM", reason: "Main deity darshan, supreme spiritual energy." },
        { name: "Silathoranam Natural Arch", desc: "A rare geological arch in Tirumala hills associated with the divine arrival of the Lord.", timing: "06:00 AM - 06:00 PM", reason: "Significant heritage and mythological landmark." },
        { name: "Kapila Theertham Falls", desc: "A holy waterfall and ancient Shiva shrine at the foot of the hills.", timing: "05:00 AM - 08:00 PM", reason: "Important bathing location prior to climbing." }
      ],
      sabarimala: [
        { name: "Sannidhanam Pathinettampadi", desc: "The sacred 18 gold-plated steps leading to the main temple complex.", timing: "04:00 AM - 11:00 PM", reason: "Must climb for full pilgrimage merit (requires Irumudi)." },
        { name: "Pamba Snana Ghat", desc: "The holy bath bank of the Pamba river.", timing: "24 Hours", reason: "Ablutions and absolute purification rituals before trek." }
      ],
      varanasi_kashi: [
        { name: "Kashi Vishwanath Jyotirlinga", desc: "One of the key holy Shiva temples on the banks of Ganga.", timing: "04:00 AM - 11:00 PM", reason: "Core Jyotirlinga darshan, ancient spiritual liberation." },
        { name: "Dashashwamedh Ghat Aarti", desc: "Grand daily prayer ceremony displaying fire rituals.", timing: "06:00 PM - 07:30 PM", reason: "Unmatched aesthetic and devotional ceremony." }
      ]
    };
    
    // Generic generator if not present
    const defaultPOIs = list[hub];
    if (defaultPOIs) return defaultPOIs;

    const matchedHub = HUBS.find(h => h.id === hub) || HUBS[0];
    return [
      { name: `${matchedHub.name} Main Shrine`, desc: "The spiritual core and main prayer altar of the temple complex.", timing: "05:00 AM - 09:00 PM", reason: "Primal deity interaction." },
      { name: `${matchedHub.name} Sacred Pond`, desc: "Holy water tank used for cleansing rituals and historical baths.", timing: "06:00 AM - 06:00 PM", reason: "Purification rites." }
    ];
  };

  const handleNavigate = (poi) => {
    onClose();
    const matchedHub = HUBS.find(h => h.id === hub) || HUBS[0];
    
    // Plausibly map coordinate offset
    const lat = matchedHub.coords[0] + 0.0015;
    const lng = matchedHub.coords[1] + 0.0018;

    window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', {
      detail: {
        map_commands: [
          {
            action: 'set_view',
            center: [lat, lng],
            zoom: 16,
            label: poi.name
          },
          {
            action: 'draw_route',
            points: [
              matchedHub.coords,
              [lat, lng]
            ],
            label: `Path to ${poi.name}`
          }
        ]
      }
    }));
  };

  const pois = getPOIs();

  return (
    <div className="space-y-6">
      <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between border border-slate-100">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black tracking-wider text-slate-400 uppercase">Target Hub</label>
          <select 
            value={hub} 
            onChange={(e) => setHub(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none w-44"
          >
            {HUBS.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {pois.map((poi, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-200 transition-all shadow-sm flex flex-col md:flex-row justify-between gap-4">
            <div className="space-y-2">
              <h4 className="text-base font-black text-slate-800 flex items-center gap-1.5">
                <Star size={16} className="text-amber-500 fill-amber-500" /> {poi.name}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">{poi.desc}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1.5">
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md w-fit">Timings: {poi.timing}</span>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md w-fit">Reason: {poi.reason}</span>
              </div>
            </div>
            <button 
              onClick={() => handleNavigate(poi)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider py-2.5 px-5 rounded-xl shadow-md transition-all self-center md:self-end flex items-center gap-1 shrink-0 w-full md:w-auto justify-center"
            >
              <Compass size={12} /> Navigate There
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function AiOraclePanel({ isOpen, onClose }) {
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
              <h2 className="text-xl font-black tracking-tight text-slate-800 uppercase font-outfit">Divine Navigator</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Neural Guide • Route Sync • Vedic Time</p>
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
              <TabPanel>
                <ItineraryPlanner currentHub="tirupati" onClose={onClose} />
              </TabPanel>
              <TabPanel>
                <PrayerGenerator />
              </TabPanel>
              <TabPanel>
                <Panchangam />
              </TabPanel>
              <TabPanel>
                <FacilityFinder currentHub="tirupati" onClose={onClose} />
              </TabPanel>
              <TabPanel>
                <VoiceAssistant onClose={onClose} />
              </TabPanel>
              <TabPanel>
                <POIRecommendations currentHub="tirupati" onClose={onClose} />
              </TabPanel>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
