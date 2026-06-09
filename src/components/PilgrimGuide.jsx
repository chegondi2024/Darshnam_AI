import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Map, Mic, ShieldAlert, Sparkles, X, ChevronRight, Info, BookOpen, 
  Star, HeartHandshake, Navigation, Clock, MessageCircle, HelpCircle, 
  Compass, Copy, Check 
} from 'lucide-react';

const TABS = [
   { id: 'about',       icon: <Star size={15}/>,          label: 'About' },
   { id: 'smartnav',    icon: <Navigation size={15}/>,    label: 'Smart Nav' },
   { id: 'ai_features', icon: <Sparkles size={15}/>,      label: 'AI Features' },
   { id: 'ai_siri',     icon: <Mic size={15}/>,           label: 'Darshan Siri' },
   { id: 'map',         icon: <Map size={15}/>,           label: 'Map Guide' },
   { id: 'ask_ai_map',  icon: <Compass size={15}/>,       label: 'Ask AI Map' },
   { id: 'smartfill',   icon: <BookOpen size={15}/>,      label: 'Smart Fill' },
   { id: 'sos',         icon: <ShieldAlert size={15}/>,   label: 'Emergency' },
   { id: 'diagnostics', icon: <HelpCircle size={15}/>,    label: 'Diagnostics' },
];

const MOBILE_PRIMARY_TAB_IDS = ['about', 'smartnav', 'map', 'ask_ai_map'];

const Card = ({ color, title, icon, children }) => (
   <div className={`p-5 rounded-3xl border ${color} mb-4 shadow-sm backdrop-blur-md transition-all hover:shadow-md`}>
      <h3 className="text-base font-black text-slate-900 flex items-center gap-2 mb-3">{icon} {title}</h3>
      {children}
   </div>
);

const Step = ({ num, color, title, desc, examples }) => (
   <div className={`flex items-start gap-4 p-5 rounded-3xl border mb-3 ${color} transition-all hover:shadow-sm`}>
      <div className="w-12 h-12 rounded-2xl bg-white shadow flex items-center justify-center text-xl font-black text-slate-700 shrink-0">{num}</div>
      <div>
         <h3 className="font-black text-slate-900 text-base mb-1">{title}</h3>
         <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
         {examples && (
            <div className="mt-2 flex flex-wrap gap-2">
               {examples.map((e, i) => (
                  <span key={i} className="text-[11px] bg-white border border-slate-200 px-3 py-1 rounded-full text-slate-700 italic shadow-sm">"{e}"</span>
               ))}
            </div>
         )}
      </div>
   </div>
);

const FEATURES_LIST = [
   { icon: '🕒', title: 'Live Queue Wait Times', desc: 'Know exactly how long the line is. Displays real-time wait times and crowd densities across primary temple queue gates to help you bypass long lines.' },
   { icon: '🗺️', title: 'Live Map Navigation', desc: 'Where-to-where navigation with travel modes. Provides precise route mapping, travel times, and custom speed multipliers for walking, trekking, or driving.' },
   { icon: '🎙️', title: 'Voice AI (Darshan Siri)', desc: 'Ask queries or open hubs in English, Hindi, and Telugu. Toggle languages directly in the voice controller panel for fully hands-free command execution.' },
   { icon: '🚨', title: 'SOS Emergency Portal', desc: 'Report incidents instantly with geo-tracking. Transmits live coordinates to shrine responders in case of medical issues, lost persons, or crowd pressure.' },
   { icon: '📅', title: 'Festival Forecast', desc: 'Know the best day & time to visit. Employs historical datasets and regional calendars to forecast peak auspicious days and avoid peak rush hours.' },
   { icon: '🅿️', title: 'Parking & Transit', desc: 'Live bus/parking status near the temple Hub. Displays real-time parking slot occupancy, bus bay intervals, and transit bus locations.' },
   { icon: '🛅', title: 'Global Locker & Room Status', desc: 'Live facility tracking across all hubs. Monitors locker fullness levels and cottage occupancy to optimize your arrival.' }
];

const PilgrimGuide = ({ open, onClose, initialTab = 'about' }) => {
   const [activeTab, setActiveTab] = useState(initialTab);
   const [copiedCmd, setCopiedCmd] = useState(null);
   const [selectedFeature, setSelectedFeature] = useState(null);
   const [showMobileMoreTabs, setShowMobileMoreTabs] = useState(false);
   const tabsScrollerRef = useRef(null);
   const [canScrollTabsLeft, setCanScrollTabsLeft] = useState(false);
   const [canScrollTabsRight, setCanScrollTabsRight] = useState(false);

   const mobilePrimaryTabs = TABS.filter((tab) => MOBILE_PRIMARY_TAB_IDS.includes(tab.id));
   const mobileSecondaryTabs = TABS.filter((tab) => !MOBILE_PRIMARY_TAB_IDS.includes(tab.id));
   const mobileSecondaryActive = mobileSecondaryTabs.some((tab) => tab.id === activeTab);

   // Sync initialTab when modal opens
   useEffect(() => {
      if (open && initialTab) {
         setActiveTab(initialTab);
         setShowMobileMoreTabs(false);
      }
   }, [open, initialTab]);

   useEffect(() => {
      if (!open) return;
      const el = tabsScrollerRef.current;
      if (!el) return;
      const updateScrollState = () => {
         setCanScrollTabsLeft(el.scrollLeft > 4);
         setCanScrollTabsRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
      };
      updateScrollState();
      const id = setTimeout(updateScrollState, 80);
      el.addEventListener('scroll', updateScrollState, { passive: true });
      window.addEventListener('resize', updateScrollState);
      return () => {
         clearTimeout(id);
         el.removeEventListener('scroll', updateScrollState);
         window.removeEventListener('resize', updateScrollState);
      };
   }, [open, activeTab]);

   const scrollTabs = (direction) => {
      const el = tabsScrollerRef.current;
      if (!el) return;
      el.scrollBy({ left: direction === 'left' ? -240 : 240, behavior: 'smooth' });
   };

   const handleCopy = (text, id) => {
      navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 2000);
   };

   const renderFeatureCards = FEATURES_LIST.map((f, i) => (
      <div 
         key={i} 
         onClick={() => setSelectedFeature(f)}
         className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-100/80 shadow-xs transition-all hover:scale-[1.01] hover:shadow-sm cursor-pointer active:scale-95 duration-150"
      >
         <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-xl shrink-0 border border-slate-100/50">{f.icon}</div>
         <div className="flex-1 min-w-0">
            <h4 className="font-bold text-slate-800 text-[13px] leading-tight tracking-tight">{f.title}</h4>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5 leading-normal">{f.desc}</p>
         </div>
      </div>
   ));

   return (
      <AnimatePresence>
         {open && (
            <motion.div
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="fixed inset-0 z-[60000] flex items-center justify-center p-4 sm:p-8 bg-slate-900/60 backdrop-blur-md"
               onClick={(e) => e.target === e.currentTarget && onClose()}
            >
               <motion.div
                  initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="bg-white w-full max-w-5xl max-h-[92vh] rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.3)] border border-white relative flex flex-col overflow-hidden"
               >
                  {/* ── Header ── */}
                  <div className="relative bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 px-4 sm:px-8 pt-8 pb-0 shrink-0">
                     <button onClick={onClose} className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors z-20 border border-white/10">
                        <X size={18}/>
                     </button>
                     <div className="flex items-center gap-3 mb-1">
                        <Sparkles className="text-yellow-400 w-8 h-8 animate-pulse"/>
                        <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-widest">Pilgrim Guide</h2>
                     </div>
                     <p className="text-indigo-300 text-xs sm:text-sm mb-5">Your complete guide to India's Pilgrimage AI Platform</p>

                     {/* Tabs */}
                     <div className="sm:hidden mb-2">
                        <div className="grid grid-cols-2 gap-2">
                           {mobilePrimaryTabs.map((t) => (
                              <button
                                 key={t.id}
                                 onClick={() => {
                                    setActiveTab(t.id);
                                    setShowMobileMoreTabs(false);
                                 }}
                                 className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-wider transition-all border ${activeTab === t.id ? 'bg-white text-indigo-900 border-white' : 'bg-white/10 text-white/80 border-white/10'}`}
                              >
                                 {t.icon} {t.label}
                              </button>
                           ))}
                        </div>
                        <div className="mt-2">
                           <button
                              onClick={() => setShowMobileMoreTabs((prev) => !prev)}
                              className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-wider transition-all border ${mobileSecondaryActive ? 'bg-white text-indigo-900 border-white' : 'bg-white/10 text-white/80 border-white/10 hover:bg-white/20'}`}
                           >
                              More Sections
                              <span className={`transition-transform ${showMobileMoreTabs ? 'rotate-180' : ''}`}>▼</span>
                           </button>
                        </div>

                        <AnimatePresence>
                           {showMobileMoreTabs && (
                              <motion.div
                                 initial={{ opacity: 0, y: -6 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 exit={{ opacity: 0, y: -6 }}
                                 className="mt-2 grid grid-cols-2 gap-2"
                              >
                                 {mobileSecondaryTabs.map((t) => (
                                    <button
                                       key={t.id}
                                       onClick={() => {
                                          setActiveTab(t.id);
                                          setShowMobileMoreTabs(false);
                                       }}
                                       className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-wider transition-all border ${activeTab === t.id ? 'bg-white text-indigo-900 border-white' : 'bg-white/10 text-white/80 border-white/10'}`}
                                    >
                                       {t.icon} {t.label}
                                    </button>
                                 ))}
                              </motion.div>
                           )}
                        </AnimatePresence>
                     </div>

                     <div className="relative -mx-2 px-2 hidden sm:block">
                        <div className="pointer-events-none absolute left-2 top-0 h-full w-8 bg-gradient-to-r from-indigo-950/80 to-transparent" />
                        <div className="pointer-events-none absolute right-2 top-0 h-full w-8 bg-gradient-to-l from-indigo-950/80 to-transparent" />

                        {canScrollTabsLeft && (
                           <button
                              type="button"
                              onClick={() => scrollTabs('left')}
                              className="absolute left-0 top-1/2 z-10 -translate-y-1/2 w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 border border-white/20 text-white backdrop-blur-sm flex items-center justify-center"
                              aria-label="Scroll tabs left"
                           >
                              ◀
                           </button>
                        )}
                        {canScrollTabsRight && (
                           <button
                              type="button"
                              onClick={() => scrollTabs('right')}
                              className="absolute right-0 top-1/2 z-10 -translate-y-1/2 w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 border border-white/20 text-white backdrop-blur-sm flex items-center justify-center"
                              aria-label="Scroll tabs right"
                           >
                              ▶
                           </button>
                        )}

                        <div
                           ref={tabsScrollerRef}
                           className="flex gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                        >
                           {TABS.map(t => (
                              <button
                                 key={t.id}
                                 onClick={(e) => {
                                    setActiveTab(t.id);
                                    e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                                 }}
                                 className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-t-2xl font-black text-[11px] uppercase tracking-wider whitespace-nowrap transition-all border ${activeTab === t.id ? 'bg-white text-indigo-900 shadow-sm border-white' : 'bg-white/10 text-white/80 hover:bg-white/20 border-white/10'}`}
                              >
                                 {t.icon} {t.label}
                              </button>
                           ))}
                        </div>
                     </div>
                  </div>

                  {/* ── Content ── */}
                  <div className="p-6 overflow-y-auto flex-1 sacred-scrollbar bg-slate-50/50">
                     <AnimatePresence mode="wait">

                        {/* ═══════════ ABOUT ═══════════ */}
                        {activeTab === 'about' && (
                           <motion.div key="about" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <Card color="bg-yellow-50 border-yellow-200" title="🛕  What is Darshanam AI?" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed">
                                    <strong className="text-indigo-700">Darshanam AI</strong> is India's first Pilgrimage Intelligence Platform. It connects <strong>12 major temples</strong> — Tirupati, Sabarimala, Kashi Vishwanath, Puri Jagannath and more — into one live dashboard so every pilgrim can plan a smooth, stress-free visit.
                                 </p>
                              </Card>
                              <Card color="bg-emerald-50 border-emerald-200" title="🙏  Who is it for?" icon={null}>
                                 <ul className="text-sm text-slate-600 space-y-2 font-medium">
                                    <li>✅ <strong className="text-slate-800">Common pilgrims</strong> who want to know queue wait time before standing in line</li>
                                    <li>✅ <strong className="text-slate-800">Families with elders / children</strong> who need facilities info (toilets, medical, lockers)</li>
                                    <li>✅ <strong className="text-slate-800">First-time visitors</strong> who don't know the route or what token to book</li>
                                    <li>✅ <strong className="text-slate-800">Anyone</strong> — no technical knowledge needed at all</li>
                                 </ul>
                              </Card>
                              <Card color="bg-indigo-50 border-indigo-200" title="⚡  Key Features at a Glance" icon={null}>
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {renderFeatureCards}
                                 </div>
                              </Card>
                              <Card color="bg-slate-50 border-slate-200" title="🏛️  Supported Temples (12 Hubs)" icon={null}>
                                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {['Tirupati','Sabarimala','Vijayawada','Srisailam','Simhachalam','Annavaram','Madurai Meenakshi','Varanasi Kashi','Puri Jagannath','Kedarnath','Badrinath','Somnath'].map(t => (
                                       <span key={t} className="text-[11px] bg-white border border-indigo-100 px-2 py-1.5 rounded-xl text-indigo-700 font-bold text-center shadow-xs transition-colors hover:bg-indigo-50/50">{t}</span>
                                    ))}
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ SMART NAV ═══════════ */}
                        {activeTab === 'smartnav' && (
                           <motion.div key="smartnav" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-3xl p-5 text-white mb-2 shadow-md">
                                 <h3 className="font-black text-lg flex items-center gap-2"><Navigation size={20}/> Smart Navigation (Where-to-Where)</h3>
                                 <p className="text-sm text-indigo-100 mt-1">Get precise directions between any two points in the temple complex using live geo-coordinate intelligence.</p>
                              </div>

                              <Card color="bg-indigo-50 border-indigo-200" title="📍 Natural Wayfinding" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed">
                                    Simply ask the map or the chatbot to route you between key points. You can type or say phrases like:
                                 </p>
                                 <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                    <div className="p-3 bg-white rounded-2xl border border-indigo-100 italic shadow-sm">"Route from Locker to Temple"</div>
                                    <div className="p-3 bg-white rounded-2xl border border-indigo-100 italic shadow-sm">"PAC-1 se mandir ka rasta dikhao"</div>
                                    <div className="p-3 bg-white rounded-2xl border border-indigo-100 italic shadow-sm">"Locker nundi gudi ki route cheppu"</div>
                                    <div className="p-3 bg-white rounded-2xl border border-indigo-100 italic shadow-sm">"Directions from Parking to Entry Point 2"</div>
                                 </div>
                              </Card>

                              <Card color="bg-emerald-50 border-emerald-200" title="🚶 Travel Mode Selectors" icon={null}>
                                 <p className="text-sm text-slate-600 mb-3">
                                    The navigation dashboard provides custom travel speed multipliers to calculate accurate ETAs for your journey:
                                 </p>
                                 <div className="grid grid-cols-3 gap-2">
                                    <div className="p-3 bg-white border border-emerald-100 rounded-2xl text-center shadow-xs">
                                       <span className="text-xl">🚶</span>
                                       <div className="text-xs font-bold text-slate-800 mt-1">Walk</div>
                                       <div className="text-[10px] text-slate-400">Standard pedestrian routes</div>
                                    </div>
                                    <div className="p-3 bg-white border border-emerald-100 rounded-2xl text-center shadow-xs">
                                       <span className="text-xl">🥾</span>
                                       <div className="text-xs font-bold text-slate-800 mt-1">Trek / Climb</div>
                                       <div className="text-[10px] text-slate-400">Steep stairways or ghat routes</div>
                                    </div>
                                    <div className="p-3 bg-white border border-emerald-100 rounded-2xl text-center shadow-xs">
                                       <span className="text-xl">🚗</span>
                                       <div className="text-xs font-bold text-slate-800 mt-1">Drive / Shuttle</div>
                                       <div className="text-[10px] text-slate-400">Outer ring roads & transit buses</div>
                                    </div>
                                 </div>
                              </Card>

                              <Card color="bg-amber-50 border-amber-200" title="🔥 Crowd Congestion & Smart Rerouting" icon={null}>
                                 <ul className="text-sm text-slate-600 space-y-2 font-medium">
                                    <li className="flex items-start gap-2">
                                       <span className="text-red-500">🔴</span>
                                       <div><strong>High Congestion:</strong> Heavy pilgrim queue. System advises alternative pathways.</div>
                                    </li>
                                    <li className="flex items-start gap-2">
                                       <span className="text-yellow-500">🟡</span>
                                       <div><strong>Moderate Traffic:</strong> Standard movement. Slight delay near entry barriers.</div>
                                    </li>
                                    <li className="flex items-start gap-2">
                                       <span className="text-emerald-500">🟢</span>
                                       <div><strong>Clear Path:</strong> Smooth movement. Highly recommended route for elders and families.</div>
                                    </li>
                                 </ul>
                              </Card>

                              <Card color="bg-slate-50 border-slate-200" title="📖 Indian Pilgrim Landmark Dictionary" icon={null}>
                                 <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                                    The AI is pre-trained on regional terminology used across Indian shrines, automatically mapping local phrases to map coordinates:
                                 </p>
                                 <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                                    <table className="w-full text-left border-collapse text-xs">
                                       <thead>
                                          <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 font-bold">
                                             <th className="p-2.5">Regional Spoken Phrase</th>
                                             <th className="p-2.5">Platform Landmark Mapping</th>
                                          </tr>
                                       </thead>
                                       <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                                          <tr>
                                             <td className="p-2.5 font-semibold text-slate-900">Gudi / Mandir / Kovil / Devasthanam</td>
                                             <td className="p-2.5">Main Shrine / Sanctum Sanctorum</td>
                                          </tr>
                                          <tr>
                                             <td className="p-2.5 font-semibold text-slate-900">PAC / Pilgrim Amenities Hall / Choultry</td>
                                             <td className="p-2.5">Free Rest Rooms & Luggage Hall</td>
                                          </tr>
                                          <tr>
                                             <td className="p-2.5 font-semibold text-slate-900">Kalyanakatta / Shaving / Hair Tonsure</td>
                                             <td className="p-2.5">Tonsure Center</td>
                                          </tr>
                                          <tr>
                                             <td className="p-2.5 font-semibold text-slate-900">Sannidhanam / Sopanam / Vaikuntam</td>
                                             <td className="p-2.5">Primary Entry Queues</td>
                                          </tr>
                                          <tr>
                                             <td className="p-2.5 font-semibold text-slate-900">Locker / Bag Store / Footwear stand</td>
                                             <td className="p-2.5">Safe Cloak Rooms</td>
                                          </tr>
                                       </tbody>
                                    </table>
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ AI FEATURES (NEW) ═══════════ */}
                        {activeTab === 'ai_features' && (
                           <motion.div key="ai_features" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-br from-indigo-800 via-slate-900 to-indigo-950 rounded-3xl p-6 text-white mb-2 shadow-xl border border-white/5 relative overflow-hidden">
                                 <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                                 <h3 className="font-black text-lg flex items-center gap-2"><Sparkles className="text-yellow-400 animate-pulse" size={20}/> Pilgrim Intelligence Core</h3>
                                 <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                                    Explore the 11 specialized AI systems built to support, guide, and protect your pilgrimage across India's sacred hubs:
                                 </p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-2">
                                 {[
                                    { title: 'Ancient Wisdom', subtitle: 'Sthala Purana', desc: 'Uncover deep mythological history, sacred tales, and temple architecture secrets. Gain insights into ritual significance and cultural heritage. Enhance your pilgrimage experience with contextual stories.', icon: '📜', color: 'border-amber-100 bg-amber-50/40 text-amber-800' },
                                    { title: 'Density Vision', subtitle: 'Crowd Oracle', desc: 'Pre-calculate high-congestion queue bottlenecks using predictive vision modeling. Visualize crowd flow patterns for optimal planning. Receive alerts when congestion exceeds safe thresholds.', icon: '📈', color: 'border-indigo-100 bg-indigo-50/40 text-indigo-800' },
                                    { title: 'Sacred Food', subtitle: 'Bhog Advisor', desc: 'Live announcements on prasadam distributions, free meals, and culinary schedules. Find nearby food stalls and their timings. Get dietary suggestions based on temple customs.', icon: '🥣', color: 'border-orange-100 bg-orange-50/40 text-orange-800' },
                                    { title: 'Route Architect', subtitle: 'Mission Planner', desc: 'Auto-customize step counts, trek paths, and barrier bypasses. Generate optimal routes based on terrain and pilgrim stamina. Adjust plans in real-time with live updates.', icon: '🧭', color: 'border-emerald-100 bg-emerald-50/40 text-emerald-800' },
                                    { title: 'Darshan Sahayak', subtitle: 'Accessibility AI', desc: 'Instantly requests wheelchairs, golf cart shuttle transits, and priority pathways. Locate accessible facilities nearby. Receive personalized assistance recommendations.', icon: '♿', color: 'border-sky-100 bg-sky-50/40 text-sky-800' },
                                    { title: 'Panchangam', subtitle: 'Daily Dharma', desc: 'Track auspicious tithis, daily ritual calendars, and astronomical solar phases. Get personalized dharma reminders. Align your activities with celestial timings.', icon: '☀️', color: 'border-yellow-100 bg-yellow-50/40 text-yellow-700' },
                                    { title: 'Financials', subtitle: 'Expense Planner', desc: 'Set spiritual trip budgets, track seva tickets, and archive digital receipts. Monitor spending across temples. Generate expense reports for personal records.', icon: '💵', color: 'border-teal-100 bg-teal-50/40 text-teal-800' },
                                    { title: 'Scam Shield', subtitle: 'Pilgrim Safety', desc: 'Real-time detection of vendor price gouging, fake guides, and transport scams. Receive instant alerts about unsafe offers. Access verified vendor listings.', icon: '🛡️', color: 'border-rose-100 bg-rose-50/40 text-rose-800' },
                                    { title: 'Sacred Flow', subtitle: 'Queue Map', desc: 'Detailed spatial heatmaps plotting line status and exit corridors. Visualize crowd density gradients over time. Get recommendations for low-wait routes.', icon: '✈️', color: 'border-cyan-100 bg-cyan-50/40 text-cyan-800' },
                                    { title: 'Divine Frames', subtitle: 'Camera Assistant', desc: 'Find designated photography vantage points and cell phone restriction zones. Suggest optimal lighting conditions. Provide quick share options for captured moments.', icon: '📷', color: 'border-purple-100 bg-purple-50/40 text-purple-800' },
                                    { title: 'Ritual Oracle', subtitle: 'Seva Advisor', desc: 'Smart guidance explaining ritual procedures and matching sevas to your path. Receive step-by-step instructions for complex ceremonies. Get personalized seva recommendations.', icon: '🏵️', color: 'border-pink-100 bg-pink-50/40 text-pink-800' },
                                 ].map((feat, idx) => (
                                    <div key={idx} className={`p-4 rounded-[2rem] border ${feat.color} shadow-xs transition-all hover:scale-[1.02] hover:shadow-md flex flex-col justify-between`}>
                                       <div>
                                          <div className="flex items-center gap-3 mb-2">
                                             <span className="text-xl bg-white w-9 h-9 rounded-xl shadow-xs flex items-center justify-center shrink-0 border border-slate-100">{feat.icon}</span>
                                             <div>
                                                <div className="text-[9px] uppercase font-black tracking-widest opacity-80">{feat.title}</div>
                                                <div className="text-xs font-black uppercase tracking-tight text-slate-800">{feat.subtitle}</div>
                                             </div>
                                          </div>
                                          <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">{feat.desc}</p>
                                       </div>
                                    </div>
                                 ))}
                              </div>

                              <div className="bg-indigo-50 border border-indigo-200 rounded-3xl p-4 flex gap-3 items-center mt-1">
                                 <Mic className="text-indigo-600 shrink-0 animate-pulse" size={24} />
                                 <div>
                                    <p className="text-[10px] font-black text-indigo-800 uppercase tracking-widest">💡 How to invoke these features</p>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed font-medium">
                                       Tap the voice microphone 🎙️ or chat box and ask for any feature! For example, say: <strong className="text-indigo-700">"Check Bhog Advisor for food timings"</strong> or <strong className="text-indigo-700">"Sthala Purana details show me"</strong>.
                                    </p>
                                 </div>
                               </div>
                               <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 flex gap-3 items-center mt-2">
                                  <span className="text-xl shrink-0">🛠️</span>
                                  <div>
                                     <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Developer Mode: Error Diagnostics</p>
                                     <p className="text-xs text-slate-600 mt-0.5 leading-relaxed font-medium">
                                        The system now features smart error tracing. If any backend connection fails, the AI will provide a specific <strong className="text-slate-800">[Dev Error Code: ERR_AI_NET_500]</strong> inline, making it extremely easy for developers to debug and restore the sacred grid.
                                     </p>
                                  </div>
                               </div>
                            </motion.div>
                        )}

                        {/* ═══════════ DARSHAN SIRI ═══════════ */}
                        {activeTab === 'ai_siri' && (
                           <motion.div key="ai_siri" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-3xl p-5 text-white mb-2 shadow-md">
                                 <h3 className="font-black text-lg flex items-center gap-2"><Mic size={20}/> Darshan Siri Voice Assistant</h3>
                                 <p className="text-sm text-purple-100 mt-1">India's first multi-lingual voice platform built for seamless pilgrim guidance.</p>
                              </div>

                              <Card color="bg-purple-50 border-purple-200" title="🌐 Multi-Lingual Speech Engine" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed mb-3">
                                    Siri speaks your language! Adjust the toggle widget `[🌐 EN / हिंदी / తెలుగు]` directly on the voice panel. 
                                 </p>
                                 <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                                    <div className="p-3 bg-white rounded-2xl border border-purple-100 shadow-xs">
                                       <span className="text-base text-purple-700">English (India)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"Show me nearby toilets"</div>
                                    </div>
                                    <div className="p-3 bg-white rounded-2xl border border-purple-100 shadow-xs">
                                       <span className="text-base text-purple-700">हिन्दी (India)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"लॉकर रूम कहाँ है?"</div>
                                    </div>
                                    <div className="p-3 bg-white rounded-2xl border border-purple-100 shadow-xs">
                                       <span className="text-base text-purple-700">తెలుగు (India)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"దర్శనం క్యూ ఎంత సమయం?"</div>
                                    </div>
                                 </div>
                              </Card>

                              <Card color="bg-indigo-50 border-indigo-200" title="🚀 Voice-Activated Hub Switching" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed">
                                    You can instantly open any of the 12 temple dashboards without clicking. Tap the microphone and say:
                                 </p>
                                 <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                    <span className="bg-white border border-indigo-100 px-3 py-1.5 rounded-full text-slate-700 shadow-xs font-medium">"open Vijayawada hub"</span>
                                    <span className="bg-white border border-indigo-100 px-3 py-1.5 rounded-full text-slate-700 shadow-xs font-medium">"Tirupati hub open karo"</span>
                                    <span className="bg-white border border-indigo-100 px-3 py-1.5 rounded-full text-slate-700 shadow-xs font-medium">"open Tirupati in voice command"</span>
                                    <span className="bg-white border border-indigo-100 px-3 py-1.5 rounded-full text-slate-700 shadow-xs font-medium">"Sabarimala open chey"</span>
                                 </div>
                              </Card>

                              <Card color="bg-white border-slate-200" title="🗣️ Spoken Queries to Try" icon={null}>
                                 <div className="space-y-2">
                                    {[
                                       ['🌟 Tirupati','"SSD ticket wait time kitna hai?" or "Free darshan waiting time in hours"'],
                                       ['🪔 Sabarimala','"Is there any crowd warning near 18 steps?" or "Pamba nundi trekking distance entha?"'],
                                       ['🔱 Varanasi','"Kashi temple opening times" or "Ganga Aarti timings tell me"'],
                                       ['⛰️ Kedarnath','"Kedarnath trekking weather today" or "Helicopter booking details"']
                                    ].map(([title, desc], idx) => (
                                       <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-start gap-3">
                                          <span className="font-bold text-xs text-indigo-700 shrink-0 w-24">{title}</span>
                                          <span className="text-xs text-slate-600 italic">"{desc}"</span>
                                       </div>
                                    ))}
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ MAP GUIDE ═══════════ */}
                        {activeTab === 'map' && (
                           <motion.div key="map" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-5 text-white mb-2">
                                 <h3 className="font-black text-lg mb-1">🗺️ How the Map Works</h3>
                                 <p className="text-sm text-blue-100">When you open any temple hub, a live interactive map opens. Here's what every icon means:</p>
                              </div>
                              <Card color="bg-white border-slate-200" title="Map Markers — What do the icons mean?" icon={null}>
                                 {[
                                    ['🟡','Temple / Main Shrine','Click to see darshan queue status and history'],
                                    ['🔴','Queue Entry Point','Red = Very crowded. Orange = Moderate. Green = Clear'],
                                    ['🔵','Locker / Cloak Room','Store your bags and footwear safely here'],
                                    ['🟢','Toilet Complex','Nearest clean restroom location'],
                                    ['⚕️','Medical / First Aid','Hospital or first-aid point near the temple'],
                                    ['🚌','Bus Stand / Transit','Nearest official bus or shuttle stop'],
                                    ['🅿️','Parking Area','Current parking availability status'],
                                    ['📍','Your Location','Blue dot = where you are right now (if GPS is on)'],
                                 ].map(([icon,label,desc],i) => (
                                    <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                                       <span className="text-2xl w-8 text-center shrink-0">{icon}</span>
                                       <div>
                                          <div className="text-sm font-black text-slate-800">{label}</div>
                                          <div className="text-[11px] text-slate-400">{desc}</div>
                                       </div>
                                    </div>
                                 ))}
                              </Card>
                              <Card color="bg-blue-50 border-blue-200" title="🖱️ Map Controls — How to interact" icon={null}>
                                 <div className="space-y-2 text-sm text-slate-600 font-medium">
                                    <p>📱 <strong>Pinch to zoom</strong> on mobile. Scroll wheel on desktop.</p>
                                    <p>👆 <strong>Tap any marker</strong> to see details — wait time, capacity, directions.</p>
                                    <p>📡 <strong>Layer buttons</strong> (top-right of map) — switch between Roads / Satellite / Traffic views.</p>
                                    <p>🔥 <strong>Heatmap overlay</strong> — red/orange areas mean high crowd density. Avoid those zones.</p>
                                 </div>
                              </Card>
                              <Card color="bg-indigo-50 border-indigo-200" title="🆕 Landing Map Enhancements" icon={null}>
                                 <ul className="text-sm text-slate-600 space-y-2 font-medium">
                                    <li><strong>All-India Search:</strong> Search cities, villages, temples, hospitals, ATMs, restaurants, and landmarks from the landing page map.</li>
                                    <li><strong>Live Layer Strip:</strong> The top status strip shows current base map, traffic/weather state, POI counts, and route ETA.</li>
                                    <li><strong>POI Symbols:</strong> Search results use clear icons like <strong>H+</strong> for hospitals, <strong>$</strong> for ATMs, <strong>R</strong> for restaurants, <strong>T</strong> for temples, and <strong>MED</strong> for pharmacies.</li>
                                    <li><strong>Fit Results:</strong> Use the Fit Results action to zoom the map so all visible POIs are framed together.</li>
                                    <li><strong>Live Results Tray:</strong> A floating results list appears on desktop, while mobile users get a bottom-sheet style POI list.</li>
                                 </ul>
                              </Card>
                              <Card color="bg-orange-50 border-orange-200" title="📍 Example: Using the Map at Tirupati" icon={null}>
                                 <ol className="text-sm text-slate-600 space-y-2 list-decimal pl-4 font-medium">
                                    <li>Open <strong>Tirupati</strong> hub from the home page</li>
                                    <li>The map opens — you see a <strong>yellow temple marker</strong> at Srivari Temple</li>
                                    <li>Red markers near VQC = very long queue. Look for green markers near toilets</li>
                                    <li>Tap the <strong>Cloak Room marker (🔵)</strong> to see how full the lockers are</li>
                                    <li>Use the <strong>Ask AI</strong> button (bottom right) to ask "shortest route to temple"</li>
                                 </ol>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ ASK AI MAP ═══════════ */}
                        {activeTab === 'ask_ai_map' && (
                           <motion.div key="ask_ai_map" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-5 text-white mb-2 shadow-md">
                                 <h3 className="font-black text-lg flex items-center gap-2"><Compass size={20} className="animate-spin-slow"/> Ask AI Map Assistant</h3>
                                 <p className="text-sm text-emerald-100 mt-1">A voice-activated, smart spatial assistant built directly into the live interactive map.</p>
                              </div>

                              <Card color="bg-emerald-50 border-emerald-200" title="🎙️ Hands-Free Voice Commands" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed mb-3">
                                    Control navigation and ask queries using your voice. Tap the blue microphone icon on the map.
                                 </p>
                                 <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                                    <div className="p-3 bg-white rounded-2xl border border-emerald-100 shadow-xs">
                                       <span className="text-base text-emerald-700">English (India)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"Show me the nearest toilet"</div>
                                    </div>
                                    <div className="p-3 bg-white rounded-2xl border border-emerald-100 shadow-xs">
                                       <span className="text-base text-emerald-700">हिन्दी (हिंदी)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"लॉकर रूम कहाँ है?"</div>
                                    </div>
                                    <div className="p-3 bg-white rounded-2xl border border-emerald-100 shadow-xs">
                                       <span className="text-base text-emerald-700">తెలుగు (తెలుగు)</span>
                                       <div className="text-[10px] text-slate-400 mt-0.5">"దర్శనం క్యూ ఎంత సమయం?"</div>
                                    </div>
                                 </div>
                              </Card>

                              <Card color="bg-indigo-50 border-indigo-200" title="🧠 Smart Route Parsing (Where-to-Where)" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed mb-2">
                                    The AI parses your query to find origins and destinations. Speak or type expressions like:
                                 </p>
                                 <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="p-2.5 bg-white border border-indigo-100 rounded-xl italic">"Route from Locker to Temple"</div>
                                    <div className="p-2.5 bg-white border border-indigo-100 rounded-xl italic">"Alipiri se main temple rasta"</div>
                                    <div className="p-2.5 bg-white border border-indigo-100 rounded-xl italic">"closest toilet from parking"</div>
                                    <div className="p-2.5 bg-white border border-indigo-100 rounded-xl italic">"Directions from entry point 2 to locker"</div>
                                 </div>
                              </Card>

                              <Card color="bg-teal-50 border-teal-200" title="💡 Suggestion Pills" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed mb-3">
                                    Quickly query common pilgrim info by tapping on preset suggestion pills at the bottom of the map panel:
                                 </p>
                                 <div className="flex flex-wrap gap-2">
                                    {['🌤️ Weather', '🚦 Traffic', '👥 Crowds', '🏥 Medical', '🕉️ Darshan', '🎫 Tickets', '🔐 Lockers', '🏨 Rooms', '⚡ EV Stations'].map(pill => (
                                       <span key={pill} className="bg-white border border-teal-100 px-3 py-1.5 rounded-full text-[11px] font-black text-slate-700 shadow-xs">{pill}</span>
                                    ))}
                                 </div>
                              </Card>
                              <Card color="bg-white border-emerald-100 shadow-sm" title="🆕 Ask Maps Recent Additions" icon={null}>
                                 <div className="space-y-3 text-sm text-slate-600 font-medium">
                                    <p>The map assistant now supports natural POI and live-layer requests directly from the landing page.</p>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                       <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic">"hospitals in Vijayawada"</div>
                                       <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic">"ATMs near me"</div>
                                       <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic">"restaurants around me"</div>
                                       <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic">"weather in Chennai"</div>
                                    </div>
                                    <ul className="space-y-2">
                                       <li><strong>Active selection highlight:</strong> Selected POIs are emphasized both on the map and in the result tray.</li>
                                       <li><strong>Permanent labels:</strong> POI names remain visible above markers instead of requiring hover.</li>
                                       <li><strong>Voice + typed flow:</strong> The same Ask Maps parser works for both microphone and text input.</li>
                                    </ul>
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ HOW TO USE ═══════════ */}
                        {activeTab === 'howto' && (
                           <motion.div key="howto" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }}>
                              <Step num="1️⃣" color="bg-yellow-50 border-yellow-200"
                                 title="Open Your Temple Hub"
                                 desc='From the home page, scroll down and find the card for your temple (e.g. "Sabarimala" or "Tirupati"). Click on the card to open the live hub dashboard.'
                              />
                              <Step num="2️⃣" color="bg-blue-50 border-blue-200"
                                 title="Check the Wait Time"
                                 desc='At the top of the hub, you will see two wait times — "Free Darshan" (no ticket needed) and "Special Entry" (paid ticket). This tells you how long the queue is right now.'
                              />
                              <Step num="3️⃣" color="bg-indigo-50 border-indigo-200"
                                 title="Use the Live Map"
                                 desc="The map shows the temple area with markers for queue points, toilets, lockers, and medical centers. Tap any marker to see its current status (open/full/crowded)."
                              />
                              <Step num="4️⃣" color="bg-emerald-50 border-emerald-200"
                                 title="Ask the AI Assistant"
                                 desc='Click the microphone 🎙️ (voice) or chat 💬 button on the bottom-right. Ask anything in simple words. No technical language needed.'
                                 examples={['Where is the nearest toilet?', 'How long is the queue?', 'Is there parking available?', 'Best time to visit today?']}
                              />
                              <Step num="5️⃣" color="bg-purple-50 border-purple-200"
                                 title="Use the Sidebar Tools"
                                 desc="On the left side of the screen, there are icon buttons for extra tools — Sector Intelligence (crowd details), Ritual Logs (live updates), Advisor (best visit time), and Booking Helper."
                              />
                              <Step num="6️⃣" color="bg-rose-50 border-rose-200"
                                 title="SOS / Emergency (if needed)"
                                 desc='If there is a medical emergency, lost person, or crowd crush — click the red SOS button on the sidebar. Your location is sent to temple authorities immediately.'
                              />
                           </motion.div>
                        )}

                        {/* ═══════════ SMART FILL ═══════════ */}
                        {activeTab === 'smartfill' && (
                           <motion.div key="smartfill" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-5 text-white mb-2 shadow-lg shadow-amber-500/20">
                                 <h3 className="font-black text-lg mb-1">✨ AI Smart Fill — Planning Made Easy</h3>
                                 <p className="text-sm text-amber-50">Stop struggling with complex forms. Just tell the AI your plan, and it will fill the details for you!</p>
                              </div>

                              <Card color="bg-amber-50 border-amber-200" title="📝 How it works" icon={null}>
                                 <ol className="text-sm text-slate-600 space-y-3 list-decimal pl-4 font-bold">
                                    <li>Click the <span className="text-amber-600">AI Smart Fill</span> button on the home page.</li>
                                    <li>Type or speak your journey plan (e.g., "I am coming to Tirupati with my family of 5 next Friday").</li>
                                    <li>AI will extract the <strong>Temple Hub</strong>, <strong>Number of People</strong>, and <strong>Travel Date</strong> automatically.</li>
                                    <li>Review the pre-filled form and click <strong>Confirm & Book</strong>.</li>
                                 </ol>
                              </Card>

                              <Card color="bg-white border-amber-100 shadow-sm" title="🗣️ Things you can say" icon={null}>
                                 <div className="space-y-3 font-medium">
                                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600">
                                       "Planning a trip to Sabarimala for 2 people on January 14th for Makara Jyothi."
                                    </div>
                                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600">
                                       "Visit Kashi Vishwanath with my parents (3 total) this Sunday morning."
                                    </div>
                                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600">
                                       "Need darshan booking for 4 people at Srisailam on June 10th."
                                    </div>
                                 </div>
                              </Card>

                              <div className="bg-amber-100/50 border border-amber-200 rounded-3xl p-4 flex gap-3 items-center">
                                 <Mic className="text-amber-600 shrink-0 animate-bounce" size={24} />
                                 <p className="text-xs text-amber-800 font-bold uppercase tracking-tight">You can use the 🎙️ Microphone to speak your plan in your own language!</p>
                              </div>
                           </motion.div>
                        )}

                        {/* ═══════════ EMERGENCY ═══════════ */}
                        {activeTab === 'sos' && (
                           <motion.div key="sos" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl p-5 text-white mb-2">
                                 <h3 className="font-black text-lg mb-1">🚨 Emergency & Safety Features</h3>
                                 <p className="text-sm text-red-100">Darshanam AI has built-in emergency tools designed for pilgrim safety in crowded temple environments.</p>
                              </div>

                              <Card color="bg-red-50 border-red-200" title="🆘 SOS — Report an Emergency" icon={null}>
                                 <p className="text-sm text-slate-600 mb-3">Find the <strong className="text-red-600">red SOS button</strong> on the left sidebar inside the temple hub. Click it and select the type of emergency:</p>
                                 <div className="grid grid-cols-2 gap-2">
                                    {[['🏥','Medical Emergency','Heart attack, fall, illness'],['👶','Lost Person','Lost child or elderly family member'],['🌊','Crowd Crush','Dangerous crowd pressure'],['🔥','Fire / Hazard','Smoke, fire, or unsafe structure']].map(([icon,t,d],i) => (
                                       <div key={i} className="bg-white border border-red-100 rounded-2xl p-3 shadow-xs">
                                          <div className="text-xl mb-1">{icon}</div>
                                          <div className="text-xs font-bold text-slate-800">{t}</div>
                                          <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{d}</div>
                                       </div>
                                    ))}
                                 </div>
                              </Card>

                              <Card color="bg-orange-50 border-orange-200" title="📍 How Your Location is Shared" icon={null}>
                                 <p className="text-sm text-slate-600 font-medium">When you click SOS, your GPS location is automatically pinned on the temple map and an alert is sent to the hub control panel. Authorities can see exactly where you are.</p>
                              </Card>

                              <Card color="bg-amber-50 border-amber-200" title="🏥 Finding Medical Help on the Map" icon={null}>
                                 <ol className="text-sm text-slate-600 space-y-1 list-decimal pl-4 font-medium">
                                    <li>Open the temple hub map</li>
                                    <li>Look for the <strong>⚕️ cross/medical marker</strong> on the map</li>
                                    <li>Tap it to see the name, distance, and phone number</li>
                                    <li>Or ask the AI: <em>"Where is the nearest hospital?"</em></li>
                                 </ol>
                              </Card>

                              <Card color="bg-blue-50 border-blue-200" title="📞 Important Temple Helpline Numbers" icon={null}>
                                 <div className="space-y-2 text-sm">
                                    {[['Tirupati (TTD)','0877-2277777'],['Sabarimala','1800-425-3838'],['Kedarnath (BKTC)','1364'],['General Emergency','112']].map(([temple,num],i) => (
                                       <div key={i} className="flex items-center justify-between bg-white border border-blue-100 rounded-xl px-4 py-2 shadow-xs">
                                          <span className="font-bold text-slate-700">{temple}</span>
                                          <span className="font-mono font-black text-blue-700">{num}</span>
                                       </div>
                                    ))}
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                        {/* ═══════════ DIAGNOSTICS ═══════════ */}
                        {activeTab === 'diagnostics' && (
                           <motion.div key="diagnostics" initial={{ opacity:0,x:-15 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:15 }} className="flex flex-col gap-3">
                              <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-3xl p-5 text-white mb-2 shadow-md">
                                 <h3 className="font-black text-lg flex items-center gap-2"><HelpCircle size={20}/> Developer Diagnostic Portal</h3>
                                 <p className="text-sm text-slate-300 mt-1">With-Code transparency reporting. Use error metrics to quickly isolate connection, API, or renderer bugs.</p>
                              </div>

                              <Card color="bg-rose-50 border-rose-200" title="❌ ERR-500: Global React Boundaries" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed">
                                    If a rendering issue occurs, the system triggers the custom <strong className="text-rose-700">Error Boundary</strong> page instead of crashing the browser:
                                 </p>
                                 <ul className="text-xs text-slate-600 space-y-2 mt-3 list-disc pl-4 font-medium">
                                    <li><strong>Actionable Tracebacks:</strong> Displays a high-contrast component stack trace containing line codes for direct developer diagnosis.</li>
                                    <li><strong>Dev Checklist:</strong> Side-by-side fix guidelines (e.g. state verification, dynamic prop checking) to guide the engineering team.</li>
                                    <li><strong>Graceful Degradation:</strong> Clear button triggers to wipe broken cache or restore to a stable offline route safely.</li>
                                 </ul>
                              </Card>

                              <Card color="bg-amber-50 border-amber-200" title="⚠️ ERR-501: Routing Offline Modes" icon={null}>
                                 <p className="text-sm text-slate-600 leading-relaxed">
                                    When connection to the central high-availability OSRM routing engine drops, the platform handles requests safely:
                                 </p>
                                 <ul className="text-xs text-slate-600 space-y-2 mt-3 list-disc pl-4 font-medium">
                                    <li><strong>Chatbot Diagnostic Drawer:</strong> Displays collapsible telemetry details (API statuses, raw JSON error templates, troubleshooting commands).</li>
                                    <li><strong>Map HUD Alert Warning:</strong> Displays a subtle red-glowing status card notifying the pilgrim they are browsing in backup offline route calculation mode.</li>
                                    <li><strong>Fallback Mechanics:</strong> Smoothly switches pathing calculations to direct-line spatial overlays so Pilgrim navigation doesn't stall.</li>
                                 </ul>
                              </Card>

                              <Card color="bg-slate-100 border-slate-300" title="💻 High-Availability API Connection Checkers" icon={null}>
                                 <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                                    Run these pre-coded terminal curl templates directly on the server to diagnose and verify local host connectivity in seconds:
                                 </p>

                                 <div className="space-y-4">
                                    {/* Command 1 */}
                                    <div className="bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-800 text-slate-100 flex flex-col relative group">
                                       <div className="flex justify-between items-center mb-2">
                                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Test AI Chatbot Endpoint Status</span>
                                          <button 
                                             onClick={() => handleCopy('curl -X POST http://localhost:5000/api/chat -H "Content-Type: application/json" -d "{\\"message\\":\\"hello\\"}"', 'chat')}
                                             className="text-slate-400 hover:text-white transition-colors bg-white/10 p-1.5 rounded-lg border border-white/5"
                                             title="Copy to Clipboard"
                                          >
                                             {copiedCmd === 'chat' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                                          </button>
                                       </div>
                                       <code className="text-[11px] font-mono whitespace-pre-wrap break-all select-all text-emerald-400">
                                          {'curl -X POST http://localhost:5000/api/chat -H "Content-Type: application/json" -d \'{"message":"hello"}\''}
                                       </code>
                                    </div>

                                    {/* Command 2 */}
                                    <div className="bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-800 text-slate-100 flex flex-col relative group">
                                       <div className="flex justify-between items-center mb-2">
                                          <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Test Backend OSRM Route Proxy Engine</span>
                                          <button 
                                             onClick={() => handleCopy('curl "http://localhost:5000/api/route?start=13.629,79.418&end=13.630,79.420"', 'route')}
                                             className="text-slate-400 hover:text-white transition-colors bg-white/10 p-1.5 rounded-lg border border-white/5"
                                             title="Copy to Clipboard"
                                          >
                                             {copiedCmd === 'route' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                                          </button>
                                       </div>
                                       <code className="text-[11px] font-mono whitespace-pre-wrap break-all select-all text-emerald-400">
                                          {'curl "http://localhost:5000/api/route?start=13.629,79.418&end=13.630,79.420"'}
                                       </code>
                                    </div>
                                 </div>
                              </Card>
                           </motion.div>
                        )}

                     </AnimatePresence>
                  </div>

                  {/* ── Footer ── */}
                  <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
                     <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Darshanam AI • Help Center</span>
                     <button onClick={onClose} className="px-8 py-3 rounded-full flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all group bg-gradient-to-r from-indigo-600 via-indigo-700 to-slate-900 hover:from-indigo-500 hover:via-indigo-600 hover:to-slate-800 border border-indigo-500/40">
                        <span className="font-black text-[12px] uppercase tracking-widest text-white">Start My Journey</span>
                        <ChevronRight size={16} className="text-white group-hover:translate-x-1 transition-transform"/>
                     </button>
                  </div>

                  {/* ── Feature Summary Modal ── */}
                  <AnimatePresence>
                     {selectedFeature && (
                        <motion.div
                           initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                           className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 sm:p-6 rounded-3xl"
                           onClick={() => setSelectedFeature(null)}
                        >
                           <motion.div
                              initial={{ scale: 0.95, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }}
                              className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full border border-slate-100"
                              onClick={(e) => e.stopPropagation()}
                           >
                              <div className="flex items-start justify-between mb-4">
                                 <div className="flex items-center gap-3">
                                    <span className="text-3xl bg-slate-50 p-2 rounded-2xl shadow-inner border border-slate-100">{selectedFeature.icon}</span>
                                    <h3 className="font-black text-lg text-slate-800 leading-tight">{selectedFeature.title}</h3>
                                 </div>
                                 <button onClick={() => setSelectedFeature(null)} className="text-slate-400 hover:text-slate-700 bg-slate-50 p-2 rounded-full transition-colors border border-slate-100">
                                    <X size={16} />
                                 </button>
                              </div>
                              <p className="text-sm text-slate-600 font-medium leading-relaxed bg-indigo-50 p-4 rounded-2xl border border-indigo-100 shadow-sm">{selectedFeature.desc}</p>
                              <button onClick={() => setSelectedFeature(null)} className="w-full mt-4 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-2xl hover:bg-slate-800 transition-colors shadow-md">Got it</button>
                           </motion.div>
                        </motion.div>
                     )}
                  </AnimatePresence>

               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
};

export default PilgrimGuide;
