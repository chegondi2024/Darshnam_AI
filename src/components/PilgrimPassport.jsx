import React, { useState, useEffect } from 'react';
import { Shield, MapPin, Ticket, Award, History, X, ChevronRight, CheckCircle, Zap, User, Loader2, Database, Fingerprint, Globe, Activity, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PilgrimPassport = ({ onClose }) => {
   const [history, setHistory] = useState([]);
   const [savedTickets, setSavedTickets] = useState([]);
   const [isLoading, setIsLoading] = useState(true);
   const [astroProfile, setAstroProfile] = useState({ rasi: '', nakshatra: '' });

   useEffect(() => {
      const fetchData = async () => {
         try {
            setIsLoading(true);
            const baseUrl = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
            const [historyRes, ticketsRes] = await Promise.all([
               fetch(`${baseUrl}/api/history`),
               fetch(`${baseUrl}/api/tickets`)
            ]);

            if (historyRes.ok && ticketsRes.ok) {
               const historyData = await historyRes.json();
               const ticketsData = await ticketsRes.json();
               setHistory(historyData.map(h => ({
                  ...h,
                  date: new Date(h.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
               })));
               setSavedTickets(ticketsData.map(t => ({
                  ...t,
                  date: new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
               })));
            } else {
               throw new Error("Link Unstable");
            }
         } catch (e) {
            const localHistory = JSON.parse(localStorage.getItem('darshanam_history')) || [];
            const localTickets = JSON.parse(localStorage.getItem('darshanam_tickets')) || [];
            setHistory(localHistory);
            setSavedTickets(localTickets);
         } finally {
            setIsLoading(false);
         }
         try {
            const localAstro = JSON.parse(localStorage.getItem('darshanam_astro_profile')) || { rasi: '', nakshatra: '' };
            setAstroProfile(localAstro);
         } catch(e) {}
      };
      fetchData();
   }, []);

   return (
      <div className="fixed inset-0 z-[20000] bg-white/80 backdrop-blur-3xl animate-fade-in overflow-hidden font-outfit text-slate-900 flex flex-col">
         
         {/* SCANLINE OVERLAY */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-50 bg-[linear-gradient(rgba(255,255,255,0)_50%,rgba(0,0,0,0.05)_50%),linear-gradient(90deg,rgba(0,0,255,0.06),rgba(0,255,0,0.02),rgba(255,0,0,0.06))] bg-[length:100%_2px,3px_100%]" />

         {/* HEADER: NEURAL IDENTITY HUB */}
         <div className="relative z-10 flex items-center justify-between px-12 py-10 border-b border-slate-100 bg-white/50">
            <div className="flex items-center gap-6">
               <div className="relative">
                  <div className="absolute -inset-2 bg-indigo-500/10 blur-xl rounded-full animate-pulse" />
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white flex items-center justify-center border border-slate-200 shadow-xl relative z-10">
                     <Fingerprint size={32} className="text-indigo-600" />
                  </div>
               </div>
               <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                     <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">Neural Identity dossier</span>
                  </div>
                  <h1 className="text-4xl font-black tracking-tighter text-slate-900 uppercase leading-none font-outfit">Mission Passport</h1>
               </div>
            </div>
            <div className="flex gap-6 items-center">
               <div className="flex flex-col items-end">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Link</span>
                  <span className="text-xs font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                     <Database size={12} /> SECURE CLOUD SYNC
                  </span>
               </div>
               <button onClick={onClose} className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center hover:bg-slate-100 transition-all active:scale-90 border border-slate-200 text-slate-400 hover:text-slate-900 shadow-sm">
                  <X size={28} />
               </button>
            </div>
         </div>

         {/* MAIN CONTENT AREA */}
         <div className="relative z-10 flex-1 overflow-y-auto sacred-scrollbar p-12">
            <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-12">
               
               {/* 🪪 COLUMN 1: TACTICAL PROFILE */}
               <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                  <div className="bg-white rounded-[3.5rem] p-10 relative overflow-hidden border border-slate-100 shadow-xl group">
                     <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 select-none pointer-events-none group-hover:opacity-[0.08] transition-opacity">
                        <Shield size={200} className="text-slate-900" />
                     </div>
                     
                     <div className="relative z-10">
                        <div className="relative mb-8 inline-block">
                           <div className="w-32 h-32 rounded-full bg-slate-50 border-4 border-white flex items-center justify-center shadow-inner relative z-10">
                              <User size={60} className="text-slate-200" />
                           </div>
                           <div className="absolute -inset-4 bg-indigo-500/10 blur-2xl rounded-full animate-pulse" />
                        </div>
                        
                        <div className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-2">Authenticated Identity</div>
                        <h2 className="text-4xl font-black tracking-tighter uppercase mb-10 font-outfit">Sacred Explorer <span className="text-indigo-600">_01</span></h2>
                        
                        <div className="space-y-6">
                           <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Hub Clearance</span>
                              <span className="text-sm font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                                 <CheckCircle size={14}/> DB VERIFIED
                              </span>
                           </div>
                           <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Divine Points</span>
                              <span className="text-sm font-black uppercase tracking-widest text-amber-600 flex items-center gap-2">
                                 <Star size={14}/> 1,250 XP
                              </span>
                           </div>
                           <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Hub Progress</span>
                              <div className="flex items-center gap-3">
                                 <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                                    <div className="h-full bg-indigo-600" style={{ width: `${(history.length / 6) * 100}%` }} />
                                 </div>
                                 <span className="text-xs font-black uppercase tracking-widest">{history.length} / 6</span>
                              </div>
                           </div>
                           <div className="flex flex-col gap-2 p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                              <div className="flex items-center justify-between mb-2">
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Astrological Identity</span>
                                 <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 flex items-center gap-1">
                                    <Star size={12}/> ACTIVE
                                 </span>
                              </div>
                              <div className="flex gap-2">
                                 <select 
                                    value={astroProfile.rasi}
                                    onChange={(e) => {
                                       const newVal = { ...astroProfile, rasi: e.target.value };
                                       setAstroProfile(newVal);
                                       localStorage.setItem('darshanam_astro_profile', JSON.stringify(newVal));
                                    }}
                                    className="w-1/2 bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2 font-black uppercase tracking-wider outline-none focus:border-indigo-500"
                                 >
                                    <option value="">Select Rasi</option>
                                    <option value="Mesha (Aries)">Mesha</option>
                                    <option value="Vrishabha (Taurus)">Vrishabha</option>
                                    <option value="Mithuna (Gemini)">Mithuna</option>
                                    <option value="Karka (Cancer)">Karka</option>
                                    <option value="Simha (Leo)">Simha</option>
                                    <option value="Kanya (Virgo)">Kanya</option>
                                    <option value="Tula (Libra)">Tula</option>
                                    <option value="Vrischika (Scorpio)">Vrischika</option>
                                    <option value="Dhanu (Sagittarius)">Dhanu</option>
                                    <option value="Makara (Capricorn)">Makara</option>
                                    <option value="Kumbha (Aquarius)">Kumbha</option>
                                    <option value="Meena (Pisces)">Meena</option>
                                 </select>
                                 <select
                                    value={astroProfile.nakshatra}
                                    onChange={(e) => {
                                       const newVal = { ...astroProfile, nakshatra: e.target.value };
                                       setAstroProfile(newVal);
                                       localStorage.setItem('darshanam_astro_profile', JSON.stringify(newVal));
                                    }}
                                    className="w-1/2 bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2 font-black uppercase tracking-wider outline-none focus:border-indigo-500"
                                 >
                                    <option value="">Select Star</option>
                                    <option value="Ashwini">Ashwini</option>
                                    <option value="Bharani">Bharani</option>
                                    <option value="Krittika">Krittika</option>
                                    <option value="Rohini">Rohini</option>
                                    <option value="Mrigashira">Mrigashira</option>
                                    <option value="Ardra">Ardra</option>
                                    <option value="Punarvasu">Punarvasu</option>
                                    <option value="Pushya">Pushya</option>
                                    <option value="Ashlesha">Ashlesha</option>
                                    <option value="Magha">Magha</option>
                                    <option value="Purva Phalguni">Purva Phalguni</option>
                                    <option value="Uttara Phalguni">Uttara Phalguni</option>
                                    <option value="Hasta">Hasta</option>
                                    <option value="Chitra">Chitra</option>
                                    <option value="Swati">Swati</option>
                                    <option value="Vishakha">Vishakha</option>
                                    <option value="Anuradha">Anuradha</option>
                                    <option value="Jyeshtha">Jyeshtha</option>
                                    <option value="Mula">Mula</option>
                                    <option value="Purva Ashadha">Purva Ashadha</option>
                                    <option value="Uttara Ashadha">Uttara Ashadha</option>
                                    <option value="Shravana">Shravana</option>
                                    <option value="Dhanishta">Dhanishta</option>
                                    <option value="Shatabhisha">Shatabhisha</option>
                                    <option value="Purva Bhadrapada">Purva Bhadrapada</option>
                                    <option value="Uttara Bhadrapada">Uttara Bhadrapada</option>
                                    <option value="Revati">Revati</option>
                                 </select>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* DIGITAL BADGES / ACHIEVEMENTS */}
                  <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl">
                     <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                           <Award size={20} className="text-amber-500" />
                           <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 font-outfit">Sacred Medallions</h3>
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{history.length} Earned</span>
                     </div>
                     <div className="grid grid-cols-3 gap-6">
                        {history.map((item, i) => (
                           <motion.div 
                              key={i} 
                              whileHover={{ y: -5, scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: i * 0.1 }}
                              className="aspect-square bg-slate-50 rounded-[1.5rem] border border-slate-100 flex flex-col items-center justify-center gap-3 group hover:border-indigo-500/50 transition-all cursor-crosshair shadow-sm hover:shadow-md"
                           >
                              <div className="relative">
                                 <div className="absolute inset-0 bg-emerald-500/10 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                                 <Shield size={24} className="text-emerald-600 group-hover:scale-110 transition-transform relative z-10" />
                              </div>
                              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-center text-slate-400 group-hover:text-indigo-600 transition-colors">{item.temple.split(' ')[0]}</span>
                           </motion.div>
                        ))}
                        <div className="aspect-square bg-slate-50/50 rounded-[1.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 opacity-40">
                           <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Locked</span>
                        </div>
                     </div>
                  </div>
               </div>

               {/* 🎫 COLUMN 2: MISSION PERMITS & HISTORY */}
               <div className="col-span-12 lg:col-span-8 flex flex-col gap-12">
                  
                  {/* ACTIVE PERMITS SECTION */}
                  <div className="flex flex-col gap-8">
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100 shadow-sm">
                              <Ticket size={24} className="text-indigo-600" />
                           </div>
                           <h2 className="text-3xl font-black tracking-tighter uppercase font-outfit">Active Mission Permits</h2>
                        </div>
                     </div>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {savedTickets.length > 0 ? savedTickets.map((ticket, i) => (
                           <motion.div 
                              key={i} 
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.1 }}
                              className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-md flex flex-col relative overflow-hidden group hover:shadow-xl transition-all cursor-pointer"
                           >
                              <div className="absolute right-0 top-0 w-48 h-48 bg-emerald-500/[0.03] rounded-full blur-[80px] -mr-20 -mt-20 pointer-events-none" />
                              <div className="absolute -left-10 bottom-0 w-32 h-32 bg-indigo-500/[0.03] rounded-full blur-[60px] pointer-events-none" />
                              
                              <div className="flex items-center justify-between mb-8 relative z-10">
                                 <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl">Verified Mission Pass</span>
                                 </div>
                                 <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter">{ticket.id}</span>
                              </div>
                              
                              <h4 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-2 font-outfit relative z-10">{ticket.temple}</h4>
                              <p className="text-sm font-black text-slate-500 mb-8 uppercase tracking-widest relative z-10">{ticket.type}</p>
                              
                              <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-100 relative z-10 shadow-inner">
                                 <div className="flex flex-col">
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Deployment Date</span>
                                    <span className="text-base font-black text-slate-900 font-mono">{ticket.date}</span>
                                 </div>
                                 <div className="flex flex-col text-right">
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Slot Window</span>
                                    <span className="text-base font-black text-slate-900 font-mono">{ticket.time}</span>
                                 </div>
                              </div>
                           </motion.div>
                        )) : (
                           <div className="col-span-2 py-20 bg-slate-50 border border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center text-slate-400 gap-4">
                              <Activity size={32} className="opacity-20 text-slate-900" />
                              <span className="text-[11px] font-black uppercase tracking-[0.4em]">No Active Mission Permits Found</span>
                           </div>
                        )}
                     </div>
                  </div>

                  {/* PILGRIMAGE CHRONOLOGY SECTION */}
                  <div className="flex flex-col gap-8 pb-20">
                     <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100 shadow-sm">
                           <History size={24} className="text-indigo-600" />
                        </div>
                        <h2 className="text-3xl font-black tracking-tighter uppercase font-outfit">Mission Chronology</h2>
                     </div>
                     
                     <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-xl overflow-hidden">
                        {history.length > 0 ? history.map((item, i) => (
                           <motion.div 
                              key={i} 
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.1 }}
                              className={`p-8 flex items-center justify-between ${i !== history.length -1 ? 'border-b border-slate-50' : ''} hover:bg-slate-50 transition-colors group`}
                           >
                              <div className="flex items-center gap-6">
                                 <div className={`w-16 h-16 rounded-[1.5rem] border flex items-center justify-center shadow-sm transition-all group-hover:scale-105 ${item.aura === 'gold' ? 'bg-amber-50 border-amber-100 text-amber-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                                    <MapPin size={28} />
                                 </div>
                                 <div className="flex flex-col">
                                    <div className="flex items-center gap-2 mb-1">
                                       <Globe size={10} className="text-slate-400" />
                                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sector Synchronized</span>
                                    </div>
                                    <span className="text-2xl font-black uppercase tracking-tighter text-slate-900 font-outfit">{item.temple}</span>
                                    <span className="text-[11px] font-black text-slate-400 font-mono tracking-tighter mt-1">{item.date}</span>
                                 </div>
                              </div>
                              <div className="flex items-center gap-4 bg-slate-50 px-6 py-3 rounded-2xl text-slate-900 border border-slate-100 group-hover:border-indigo-500/30 transition-colors shadow-sm">
                                 <CheckCircle size={18} className="text-emerald-600 group-hover:animate-pulse" />
                                 <span className="text-[11px] font-black uppercase tracking-[0.3em] leading-none">Mission Complete</span>
                              </div>
                           </motion.div>
                        )) : (
                           <div className="py-20 text-center flex flex-col items-center gap-4">
                              <History size={40} className="text-slate-200" />
                              <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em]">No Temporal Records Established</span>
                           </div>
                        )}
                     </div>
                  </div>

               </div>
            </div>
         </div>
      </div>
   );
};

export default PilgrimPassport;
