import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Shield, MapPin, Activity, Clock, ChevronRight, ChevronDown, Zap, Database, Cpu, Globe, Terminal, Sparkles, Search, Mic, Info, Heart, Scroll, Utensils, Sun, Compass, Accessibility, Banknote, ShieldAlert, PieChart, Navigation, Camera, Flower, Brain, BarChart, LocateFixed, Plus, Minus, CloudSun, CloudRain, Car, MessageCircle, HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { fetchAllSectorsData, fetchTempleKnowledgeCached } from '../services/liveDataService';
import { DISCOVERY_DATA, SECTOR_META } from '../services/templeDiscoveryService';
import { fetchRoadRoute, reverseGeocode } from '../services/routeService';

import WaitInfoModal from './WaitInfoModal';
import DarshanAdvisor from './DarshanAdvisor';
import BookingHelper from './BookingHelper';
import AiSmartForm from './AiSmartForm';
import AiPilgrimPlanner from './AiPilgrimPlanner';
import AiSacredMemories from './AiSacredMemories';
import AiTempleHistorian from './AiTempleHistorian';
import AiCrowdOracle from './AiCrowdOracle';
import AiBhogAdvisor from './AiBhogAdvisor';
import AiDailyDharma from './AiDailyDharma';
import AiSacredRoutePlanner from './AiSacredRoutePlanner';
import AiAccessibilityAssistant from './AiAccessibilityAssistant';
import AiExpensePlanner from './AiExpensePlanner';
import AiSafetyShield from './AiSafetyShield';
import AiQueueNavigator from './AiQueueNavigator';
import AiCameraAssistant from './AiCameraAssistant';
import AiSevaAdvisor from './AiSevaAdvisor';
import PilgrimProblemSolver from './PilgrimProblemSolver';
import AiChatbot from './AiChatbot';

import SabarimalaIcon from '../assets/gods/ayyappa.png';
import VijayawadaIcon from '../assets/gods/durga.png';
import SrisailamIcon from '../assets/gods/mallikarjuna.png';
import SimhachalamIcon from '../assets/gods/narasimha.png';
import AnnavaramIcon from '../assets/gods/satyanarayana.png';
import TirupatiIcon from '../assets/gods/venkateswara.png';

const API_BASE = import.meta.env.VITE_API_URL || '';

const HubCard = ({ sector, stats, onSelect, index, onOpenAdvisor, onOpenBooking }) => {
   const [hovered, setHovered] = useState(false);
   const [waitInfoSector, setWaitInfoSector] = useState(null);
   // derive friendly crowd status for display
   const upGhatStatus = stats?.traffic_intelligence?.up_ghat?.status;
   const crowdStatus = (() => {
      if (!upGhatStatus) return { label: 'Unknown', color: 'text-slate-400', dot: 'bg-slate-300' };
      if (upGhatStatus === 'HEAVY') return { label: 'Busy', color: 'text-red-500', dot: 'bg-red-500' };
      if (upGhatStatus === 'FLOWING' || upGhatStatus === 'OPTIMAL') return { label: 'Smooth', color: 'text-emerald-500', dot: 'bg-emerald-500' };
      if (upGhatStatus === 'LIMITED' || upGhatStatus === 'NORMAL') return { label: 'Limited', color: 'text-amber-500', dot: 'bg-amber-500' };
      return { label: upGhatStatus, color: 'text-slate-400', dot: 'bg-slate-300' };
   })();
   // fetch temple knowledge once per sector to surface real ticket cost
   const [ticketCostHint, setTicketCostHint] = useState(null);
   useEffect(() => {
      let cancelled = false;
      if (!sector?.id) return;
      fetchTempleKnowledgeCached(sector.id)
         .then(j => {
            const types = j?.darshan_details?.darshan_types || j?.darshan_types || [];
            const special = types.find(t => /special/i.test(t.type)) || types.find(t => /₹/.test(t.cost || ''));
            const cost = special?.cost || (special?.type && (special.type.match(/₹\s*\d+/) || [])[0]) || null;
            if (!cancelled) setTicketCostHint(cost);
         })
         .catch(() => {
            /* ignore errors, keep hint null */
         });
      return () => { cancelled = true; };
   }, [sector?.id]);
   const mouseX = useMotionValue(0);
   const mouseY = useMotionValue(0);
   const formatUpdatedAt = (isoValue) => {
      if (!isoValue) return null;
      const dt = new Date(isoValue);
      if (Number.isNaN(dt.getTime())) return null;
      return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
   };
   const updatedAtLabel = formatUpdatedAt(stats?.timestamp);

   function handleMouseMove({ currentTarget, clientX, clientY }) {
      let { left, top } = currentTarget.getBoundingClientRect();
      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
   }

   return (
      <motion.div
         initial={{ opacity: 0, y: 30 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: index * 0.1, duration: 0.5 }}
         onMouseMove={handleMouseMove}
         onMouseEnter={() => setHovered(true)}
         onMouseLeave={() => setHovered(false)}
         onClick={() => onSelect(sector.id)}
         className="group relative bg-white/95 backdrop-blur-2xl p-8 rounded-[3rem] transition-all duration-500 border border-slate-100 shadow-xl hover:shadow-[0_40px_100px_rgba(0,0,0,0.1)] cursor-pointer flex flex-col min-h-[440px] overflow-hidden"
      >
         {/* 🌌 HUB-SPECIFIC BRANDING BACKDROP */}
         <div
            className="absolute inset-0 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity duration-700 pointer-events-none"
            style={{
               backgroundImage: `url(/branding-${sector.id}.png), url(/darshan_bg.png)`,
               backgroundSize: 'cover',
               backgroundPosition: 'center',
               mixBlendMode: 'multiply'
            }}
         />

         {/* 🕵️ MOUSE TRACKING GLOW */}
         <motion.div
            className="pointer-events-none absolute -inset-px rounded-[3rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{
               background: useTransform(
                  [mouseX, mouseY],
                  ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, ${sector.accent}20, transparent 80%)`
               ),
            }}
         />

         {/* CARD HEADER */}
         <div className="flex items-start justify-between mb-8 relative z-10">
            <div className="relative">
               <div className={`absolute -inset-4 bg-gradient-to-br ${sector.color} blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700`} />
               <div className="w-20 h-20 rounded-[2rem] bg-white border border-slate-100 p-2 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative z-10 backdrop-blur-md">
                  <img src={sector.godIcon} alt="" className="w-full h-full object-contain" />
               </div>
            </div>
            <div className="text-right">
               <span className="text-6xl font-black text-slate-900/5 italic tracking-tighter group-hover:text-indigo-600/10 transition-all duration-700 block -mt-6">
                  {sector.num}
               </span>
               {stats && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 mt-2 backdrop-blur-sm">
                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                     <span className="text-[9px] font-black text-emerald-600 tracking-[0.2em] uppercase">Sector Health: {stats.grid_health ?? 92}%</span>
                     <div className="ml-3 inline-flex items-center gap-2 px-2 py-1 rounded-full bg-white border border-slate-100 shadow-sm">
                        <div className={`w-2 h-2 rounded-full ${crowdStatus.dot}`} />
                        <span className={`text-[10px] font-bold ${crowdStatus.color}`}>{crowdStatus.label}</span>
                     </div>
                  </div>
               )}
            </div>
         </div>

         {/* PERSISTENT ACTIONS (top-right) */}
         <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            <button onClick={(e) => { e.stopPropagation(); onOpenAdvisor && onOpenAdvisor(sector.id); }} title="Open Darshan Advisor" className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:scale-105 transition-transform">
               <Clock size={16} className="text-emerald-600" />
               <span className="text-xs font-bold text-slate-700">Advisor</span>
            </button>
            <button onClick={(e) => { e.stopPropagation(); onOpenBooking && onOpenBooking(sector.id); }} title="Open Booking Helper" className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:scale-105 transition-transform">
               <Globe size={16} className="text-indigo-600" />
               <span className="text-xs font-bold text-slate-700">Booking</span>
            </button>
         </div>

         {/* TITLES */}
         <div className="relative z-10 mb-6">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase group-hover:text-orange-600 transition-colors duration-300 font-outfit">
               {sector.name}
            </h2>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1 group-hover:text-orange-500 transition-colors">
               {sector.subtitle}
            </div>
            <div className="flex items-center gap-2 text-slate-500 font-bold text-[9px] uppercase tracking-[0.2em]">
               <MapPin size={10} className="text-orange-500" /> {sector.location}
            </div>
         </div>

         {/* DESCRIPTION */}
         <p className="text-slate-600 text-[11px] leading-relaxed mb-8 h-12 overflow-hidden line-clamp-2 opacity-80 group-hover:opacity-100 transition-opacity duration-300 relative z-10 font-bold">
            {sector.description}
         </p>

         {/* TELEMETRY DATA GRID */}
         <div className="mt-auto relative z-10 space-y-3">
            <AnimatePresence mode="wait">
               {stats ? (
                  <motion.div
                     key="stats"
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3"
                  >
                     {/* Simplified, clear wait-time and grid-load for common people */}
                     <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col group/stat hover:bg-white transition-colors shadow-sm max-w-[640px] mx-auto">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                           <Clock size={10} className="text-indigo-600" />
                           <span className="text-[8px] font-black uppercase tracking-widest">Estimated Wait</span>
                        </div>
                        <div className="flex items-end gap-3">
                           <div>
                              <div className="text-sm text-slate-500 font-bold">Free Sarva Darshan</div>
                              <div className="text-xl font-black text-slate-900 tracking-tighter">{stats?.darshan_metrics?.free_waiting?.value ?? '--'}H</div>
                           </div>
                           <div>
                              <div className="text-sm text-slate-500 font-bold">Special Entry</div>
                              <div className="text-xl font-black text-amber-600 tracking-tighter">{stats?.darshan_metrics?.ticket_waiting?.value ?? '--'}H</div>
                              <div className="text-[10px] text-slate-400">{ticketCostHint ? ticketCostHint : '(e.g. ₹300)'}</div>
                           </div>
                        </div>
                     </div>
                     {/* Crowd Flow card removed as requested */}
                  </motion.div>
               ) : (
                  <div className="h-[68px] w-full bg-slate-50 rounded-2xl animate-pulse flex items-center justify-center border border-slate-100">
                     <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-bounce" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Neural Link Syncing...</span>
                     </div>
                  </div>
               )}
            </AnimatePresence>

            <motion.div
               className="flex items-center justify-between pt-4 border-t border-slate-100"
            >
               <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-orange-600 transition-colors">View Details</span>
                  <span className="text-[7px] font-mono text-slate-400 uppercase tracking-widest">Hub-{sector.num} // active</span>
               </div>
               <div className="flex items-center gap-3">
                  <button onClick={(e) => { e.stopPropagation(); setWaitInfoSector(sector.id); }} title="What do these waits mean?" className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all shadow-sm">
                     <Info size={18} className="text-indigo-600" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onOpenAdvisor(sector.id); }} title="Open Darshan Advisor" className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm">
                     <Clock size={18} className="text-emerald-600" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onOpenBooking(sector.id); }} title="Open Booking Helper" className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm">
                     <Globe size={18} className="text-indigo-600" />
                  </button>
                  {/* Source badge: Live vs Simulated */}
                  {stats && (
                     <div className="ml-2 flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-100 shadow-sm text-[10px] font-bold">
                        <div className={`w-2 h-2 rounded-full ${stats.isLive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-slate-600">Source: {stats.isLive ? 'Live' : 'Simulated'}</span>
                        {updatedAtLabel && (
                           <>
                              <span className="text-slate-300">|</span>
                              <span className="text-slate-500">Last updated {updatedAtLabel}</span>
                           </>
                        )}
                     </div>
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 border border-orange-400 flex items-center justify-center text-white transition-all shadow-[0_4px_16px_rgba(255,127,0,0.25)] group-hover:scale-110 group-hover:shadow-[0_6px_24px_rgba(255,127,0,0.40)]">
                     <ChevronRight size={20} />
                  </div>
               </div>
            </motion.div>
            {waitInfoSector && (
               <WaitInfoModal open={!!waitInfoSector} sectorId={waitInfoSector} onClose={() => setWaitInfoSector(null)} />
            )}
         </div>

         {/* 🚀 SCANLINE EFFECT */}
         <div className="absolute inset-0 scanline opacity-[0.02] pointer-events-none" />
      </motion.div>
   );
};

const MapViewUpdater = ({ center, zoom, bounds }) => {
   const map = useMap();

   useEffect(() => {
      if (Array.isArray(bounds) && bounds.length >= 2) {
         map.fitBounds(bounds, { padding: [42, 42], animate: true, duration: 1.1 });
         return;
      }
      if (!center || center.length !== 2) return;
      map.flyTo(center, zoom || 12, { duration: 1.1 });
   }, [map, center, zoom, bounds]);

   return null;
};

const MapZoomControls = () => {
   const map = useMap();

   return (
      <div className="absolute right-3 top-20 z-[1200] flex flex-col gap-2">
         <button
            onClick={() => map.zoomIn()}
            className="w-9 h-9 rounded-lg bg-white/95 border border-slate-200 text-slate-700 shadow-lg flex items-center justify-center"
            title="Zoom In"
         >
            <Plus size={16} />
         </button>
         <button
            onClick={() => map.zoomOut()}
            className="w-9 h-9 rounded-lg bg-white/95 border border-slate-200 text-slate-700 shadow-lg flex items-center justify-center"
            title="Zoom Out"
         >
            <Minus size={16} />
         </button>
      </div>
   );
};

const GOOGLE_ROADS = 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
const GOOGLE_SATELLITE = 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}';
const GOOGLE_TRAFFIC = 'https://mt1.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}';
const BLANK_TILE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const ASK_MAPS_HISTORY_KEY = 'darshanam.askmaps.history.v1';

const MapCenterTracker = ({ onCenterChange, onZoomChange }) => {
   useMapEvents({
      moveend: (e) => {
         const c = e.target.getCenter();
         onCenterChange([c.lat, c.lng]);
         if (onZoomChange) onZoomChange(e.target.getZoom());
      },
      zoomend: (e) => {
         if (onZoomChange) onZoomChange(e.target.getZoom());
      }
   });

   return null;
};

const MapClickPicker = ({ onPick }) => {
   useMapEvents({
      click: (e) => {
         const { lat, lng } = e.latlng;
         onPick([lat, lng]);
      }
   });

   return null;
};

const LandingPage = ({ onSelectSector, onOpenOverseer, onOpenLogs, onOpenGuide, onOpenTrip, onFlyTo, onOpenGeoVision }) => {
   const [liveStats, setLiveStats] = useState(null);
   const [hoveredSector, setHoveredSector] = useState(null);
   const [searchQuery, setSearchQuery] = useState('');
   // Global advisor + booking modals (lifted from HubCard)
   const [globalAdvisorOpen, setGlobalAdvisorOpen] = useState(false);
   const [globalAdvisorSector, setGlobalAdvisorSector] = useState(null);
   const [globalBookingOpen, setGlobalBookingOpen] = useState(false);
   const [globalBookingSector, setGlobalBookingSector] = useState(null);
   // Nav panel states
   const [activeNavPanel, setActiveNavPanel] = useState(null); // 'about'|'faq'|'wait'|'wall'|'hubs'|'dashboard'|'resources'
   const togglePanel = (name) => setActiveNavPanel(prev => prev === name ? null : name);

   const openAdvisor = (sectorId) => { setGlobalAdvisorSector(sectorId || 'tirupati'); setGlobalAdvisorOpen(true); };
   const openBooking = (sectorId) => { setGlobalBookingSector(sectorId || 'tirupati'); setGlobalBookingOpen(true); };
   const [smartFillOpen, setSmartFillOpen] = useState(false);
   const [plannerOpen, setPlannerOpen] = useState(false);
   const [memoryOpen, setMemoryOpen] = useState(false);
   const [historianOpen, setHistorianOpen] = useState(false);
   const [crowdOracleOpen, setCrowdOracleOpen] = useState(false);
   const [bhogAdvisorOpen, setBhogAdvisorOpen] = useState(false);
   const [dailyDharmaOpen, setDailyDharmaOpen] = useState(false);
   const [routePlannerOpen, setRoutePlannerOpen] = useState(false);
   const [accessibilityOpen, setAccessibilityOpen] = useState(false);
   const [expensePlannerOpen, setExpensePlannerOpen] = useState(false);
   const [safetyShieldOpen, setSafetyShieldOpen] = useState(false);
   const [queueNavigatorOpen, setQueueNavigatorOpen] = useState(false);
   const [cameraAssistantOpen, setCameraAssistantOpen] = useState(false);
   const [chatBotOpen, setChatBotOpen] = useState(false);
   const [sevaAdvisorOpen, setSevaAdvisorOpen] = useState(false);
   const [problemSolverOpen, setProblemSolverOpen] = useState(false);
   const [lastPlanData, setLastPlanData] = useState(null);
   const [mapSearchQuery, setMapSearchQuery] = useState('');
   const [mapSearchLoading, setMapSearchLoading] = useState(false);
   const [mapSearchError, setMapSearchError] = useState('');
   const [mapDynamicSuggestions, setMapDynamicSuggestions] = useState([]);
   const [mapSuggestionsLoading, setMapSuggestionsLoading] = useState(false);
   const [mapTarget, setMapTarget] = useState({ center: [22.8, 79.0], zoom: 5 });
   const [mapFitBounds, setMapFitBounds] = useState(null);
   const [mapSearchPin, setMapSearchPin] = useState(null);
   const [mapPoiPins, setMapPoiPins] = useState([]);
   const [selectedMapPoiKey, setSelectedMapPoiKey] = useState(null);
   const [mapPinResolving, setMapPinResolving] = useState(false);
   const [mapRoutePreview, setMapRoutePreview] = useState(null);
   const [mapRouteLoading, setMapRouteLoading] = useState(false);
   const [mapRouteError, setMapRouteError] = useState('');
   const [mapAutoRouteEnabled, setMapAutoRouteEnabled] = useState(true);
   const [mapUserLocation, setMapUserLocation] = useState(null);
   const [mapTravelMode, setMapTravelMode] = useState('driving');
   const [showMapGuide, setShowMapGuide] = useState(true);
   const [showMobileMapOptions, setShowMobileMapOptions] = useState(false);
   const [mapVoiceListening, setMapVoiceListening] = useState(false);
   const [mapVoiceStatus, setMapVoiceStatus] = useState('');
   const [showAskMapsPanel, setShowAskMapsPanel] = useState(false);
   const [askMapsInput, setAskMapsInput] = useState('');
   const [askMapsHistory, setAskMapsHistory] = useState([]);
   const [mapBaseLayer, setMapBaseLayer] = useState('roads');
   const [showMapWeather, setShowMapWeather] = useState(true);
   const [showWeatherRadar, setShowWeatherRadar] = useState(true);
   const [showGoogleTraffic, setShowGoogleTraffic] = useState(true);
   const [radarOpacity, setRadarOpacity] = useState(0.45);
   const [mapCenter, setMapCenter] = useState([22.8, 79.0]);
   const [mapZoom, setMapZoom] = useState(5);
   const [mapWeather, setMapWeather] = useState(null);
   const [radarTileUrl, setRadarTileUrl] = useState(null);
   const [trafficTileUnsupported, setTrafficTileUnsupported] = useState(false);
   const [radarTileUnsupported, setRadarTileUnsupported] = useState(false);
   const [selectedSafetyAlertKey, setSelectedSafetyAlertKey] = useState(null);
   const mapVoiceRecognitionRef = useRef(null);
   const askPanelRef = useRef(null);
   const askPanelButtonRef = useRef(null);
   const mobileOptionsMenuRef = useRef(null);
   const mobileOptionsButtonRef = useRef(null);

   const draggablePinIcon = useMemo(() => L.divIcon({
      className: 'map-draggable-pin',
      html: '<div style="position:relative;display:flex;flex-direction:column;align-items:center;"><div style="width:16px;height:16px;border-radius:50%;background:#2563eb;border:2px solid #fff;box-shadow:0 4px 12px rgba(37,99,235,0.5);"></div><div style="width:2px;height:14px;background:#2563eb;"></div><div style="width:8px;height:8px;border-radius:50%;background:#1d4ed8;opacity:0.45;"></div></div>',
      iconSize: [24, 40],
      iconAnchor: [12, 32],
      popupAnchor: [0, -28]
   }), []);

   const userLocationIcon = useMemo(() => L.divIcon({
      className: 'map-user-location-pin',
      html: '<div style="width:14px;height:14px;border-radius:9999px;background:#10b981;border:2px solid #fff;box-shadow:0 0 0 6px rgba(16,185,129,0.22), 0 4px 10px rgba(16,185,129,0.5);"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -12]
   }), []);

   const getCurrentPositionAsync = () => new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
         reject(new Error('Geolocation unsupported'));
         return;
      }
      navigator.geolocation.getCurrentPosition(
         (position) => {
            resolve([position.coords.latitude, position.coords.longitude]);
         },
         () => reject(new Error('Geolocation denied')),
         { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }
      );
   });

   const getInternalRouteMode = (mode) => {
      if (mode === 'walking') return 'walking';
      if (mode === 'bicycling') return 'bicycling';
      return 'driving';
   };

   const fitPoiResults = () => {
      if (!Array.isArray(mapPoiPins) || mapPoiPins.length === 0) return;
      const bounds = mapPoiPins
         .filter((poi) => Number.isFinite(poi?.lat) && Number.isFinite(poi?.lng))
         .map((poi) => [poi.lat, poi.lng]);
      if (bounds.length === 0) return;
      setMapFitBounds(bounds);
   };

   const getPoiKey = (poi) => `${Number(poi?.lat).toFixed(5)}|${Number(poi?.lng).toFixed(5)}|${String(poi?.label || '')}`;

   const poiCategorySummary = useMemo(() => {
      if (!Array.isArray(mapPoiPins) || mapPoiPins.length === 0) return [];

      const counts = mapPoiPins.reduce((acc, poi) => {
         const key = poi?.category || 'poi';
         acc[key] = (acc[key] || 0) + 1;
         return acc;
      }, {});

      return Object.entries(counts)
         .sort((a, b) => b[1] - a[1])
         .map(([category, count]) => ({
            category,
            count,
            symbol: poiVisual(category).symbol,
         }));
   }, [mapPoiPins]);

   const mapContextMessage = useMemo(() => {
      if (mapPoiPins.length > 0) {
         const primary = poiCategorySummary[0];
         const categoryLabel = primary?.category ? primary.category.charAt(0).toUpperCase() + primary.category.slice(1) : 'POI';
         return `Showing ${mapPoiPins.length} ${categoryLabel.toLowerCase()} results. Click any icon for full details.`;
      }

      if (mapRoutePreview) {
         return 'Route preview is active. Drag the blue pin or change travel mode to refine it.';
      }

      return 'Search places across India, ask by voice, or click the map to inspect any area.';
   }, [mapPoiPins, poiCategorySummary, mapRoutePreview]);

   const visiblePoiPreview = useMemo(() => {
      if (!Array.isArray(mapPoiPins) || mapPoiPins.length === 0) return [];
      return mapPoiPins.slice(0, 5).map((poi, index) => ({
         ...poi,
         shortLabel: String(poi.label || '').split(',')[0] || `POI ${index + 1}`,
      }));
   }, [mapPoiPins]);

   const detectPoiCategory = (searchQuery = '', label = '', poiType = '', poiClass = '') => {
      const text = `${searchQuery} ${label} ${poiType} ${poiClass}`.toLowerCase();
      if (/\b(hospital|clinic|medical|doctor)\b/.test(text)) return 'hospital';
      if (/\b(atm|bank|cash)\b/.test(text)) return 'atm';
      if (/\b(restaurant|cafe|food|hotel|eat|dining)\b/.test(text)) return 'restaurant';
      if (/\b(temple|mandir|devasthanam|church|mosque|shrine)\b/.test(text)) return 'temple';
      if (/\b(pharmacy|medicine|medical store)\b/.test(text)) return 'pharmacy';
      return 'poi';
   };

   const poiVisual = (category) => {
      switch (category) {
         case 'hospital':
            return { symbol: 'H+', stroke: '#b91c1c', fill: '#ef4444' };
         case 'atm':
            return { symbol: '$', stroke: '#1d4ed8', fill: '#3b82f6' };
         case 'restaurant':
            return { symbol: 'R', stroke: '#92400e', fill: '#f59e0b' };
         case 'temple':
            return { symbol: 'T', stroke: '#6d28d9', fill: '#8b5cf6' };
         case 'pharmacy':
            return { symbol: 'MED', stroke: '#047857', fill: '#10b981' };
         default:
            return { symbol: 'POI', stroke: '#c2410c', fill: '#f97316' };
      }
   };

   const getPoiMarkerIcon = (category, isSelected = false) => {
      const visual = poiVisual(category);
      const haloSize = isSelected ? 34 : 30;
      const pinSize = isSelected ? 30 : 26;
      const pinTop = isSelected ? 4 : 6;
      const strokeWidth = isSelected ? 3 : 2;
      return L.divIcon({
         className: 'map-poi-marker',
         html: `<div style="position:relative;width:34px;height:42px;display:flex;align-items:flex-start;justify-content:center;">
            <div style="position:absolute;top:2px;width:${haloSize}px;height:${haloSize}px;border-radius:9999px;background:${visual.fill}22;border:${isSelected ? 3 : 2}px solid ${visual.fill}66;box-shadow:${isSelected ? `0 0 0 6px ${visual.fill}22` : 'none'};"></div>
            <div style="position:absolute;top:${pinTop}px;width:${pinSize}px;height:${pinSize}px;border-radius:9999px;background:${visual.fill};border:${strokeWidth}px solid ${visual.stroke};color:#fff;display:flex;align-items:center;justify-content:center;font-size:${isSelected ? 11 : 10}px;font-weight:800;box-shadow:0 6px 14px rgba(0,0,0,0.25);z-index:2;transform:${isSelected ? 'scale(1.05)' : 'scale(1)'};">${visual.symbol}</div>
            <div style="position:absolute;top:29px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:12px solid ${visual.stroke};filter:drop-shadow(0 4px 6px rgba(0,0,0,0.18));"></div>
         </div>`,
         iconSize: [34, 42],
         iconAnchor: [17, 38],
         popupAnchor: [0, -28]
      });
   };

   const focusMapLocation = async ({ lat, lng, label = 'Selected Location', zoom = 13, resolveAddress = false, enableAutoRoute = true }) => {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      setMapSearchError('');
      setMapFitBounds(null);
      setMapAutoRouteEnabled(enableAutoRoute);
      if (!enableAutoRoute) {
         setMapRoutePreview(null);
         setMapRouteError('');
      }
      setMapTarget({ center: [lat, lng], zoom });
      if (resolveAddress) {
         await resolveAndSetMapPin(lat, lng, label);
      } else {
         setMapSearchPin({ lat, lng, label });
      }
      setMapRouteError('');
   };

   const resolveAndSetMapPin = async (lat, lng, fallbackLabel = 'Selected Location') => {
      setMapPinResolving(true);
      setMapSearchError('');
      setMapSearchPin({ lat, lng, label: 'Resolving address...' });

      try {
         const name = await reverseGeocode(lat, lng);
         setMapSearchPin({ lat, lng, label: name || fallbackLabel });
      } catch (_) {
         setMapSearchPin({ lat, lng, label: fallbackLabel });
      } finally {
         setMapPinResolving(false);
      }
   };

   const handleMapPick = async (coords) => {
      if (!Array.isArray(coords) || coords.length !== 2) return;
      const [lat, lng] = coords;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      await focusMapLocation({ lat, lng, label: 'Selected Location', zoom: Math.max(mapZoom, 13), resolveAddress: true });
   };

   const handleHubSelect = (sectorId) => {
      const id = typeof sectorId === 'string' ? sectorId : sectorId?.id;
      if (!id) return;
      setGlobalBookingSector(id);
      if (onSelectSector) onSelectSector(id);
   };

   const handleSearch = (e) => {
      if (e.key === 'Enter' && searchQuery.trim()) {
         handleHubSelect(searchQuery);
         setHistorianOpen(true);
      }
   };

   const handleSmartFillConfirm = (data) => {
      setSmartFillOpen(false);
      setLastPlanData(data);
      setPlannerOpen(true);

      const hubMap = {
         'tirupati': { id: 'tirupati', url: 'https://ttdevasthanams.ap.gov.in/' },
         'sabarimala': { id: 'sabarimala', url: 'https://sabarimalaonline.org/' },
         'vijayawada': { id: 'vijayawada', url: 'https://kanakadurgamma.org/' },
         'srisailam': { id: 'srisailam', url: 'https://www.srisailadevasthanam.org/' },
         'simhachalam': { id: 'simhachalam', url: 'https://simhachalam.ap.gov.in/' },
         'annavaram': { id: 'annavaram', url: 'https://annavaramdevasthanam.nic.in/' },
         'madurai': { id: 'madurai_meenakshi', url: 'https://www.maduraimeenakshi.org/' },
         'kashi': { id: 'varanasi_kashi', url: 'https://shrikashivishwanath.org/' },
         'puri': { id: 'puri_jagannath', url: 'https://shreejagannath.in/' },
         'kedarnath': { id: 'kedarnath', url: 'https://badrinath-kedarnath.gov.in/' },
         'badrinath': { id: 'badrinath', url: 'https://badrinath-kedarnath.gov.in/' },
         'somnath': { id: 'somnath', url: 'https://somnath.org/' }
      };

      const hubKey = data.hub?.toLowerCase() || 'tirupati';
      const hubInfo = hubMap[hubKey] || Object.values(hubMap).find(h => hubKey.includes(h.id)) || hubMap['tirupati'];

      // Open official website
      window.open(hubInfo.url, '_blank');

      // Also open internal booking helper for guidance
      openBooking(hubInfo.id);
   };

   useEffect(() => {
      let pollingInterval = null;
      const syncLive = async () => {
         try {
            const data = await fetchAllSectorsData(false);
            setLiveStats(data.sectors);
         } catch (e) {
            console.error("Landing Grid Sync Failed:", e);
         }
      };

      syncLive();
      pollingInterval = setInterval(syncLive, 10 * 60 * 1000); // 10-minute dashboard auto-refresh

      const onVisibleRefresh = () => {
         if (document.visibilityState === 'visible') syncLive();
      };
      const onFocusRefresh = () => syncLive();
      window.addEventListener('focus', onFocusRefresh);
      document.addEventListener('visibilitychange', onVisibleRefresh);

      return () => {
         if (pollingInterval) clearInterval(pollingInterval);
         window.removeEventListener('focus', onFocusRefresh);
         document.removeEventListener('visibilitychange', onVisibleRefresh);
      };
   }, []);

   // Listen for global map-controller events to open advisor/booking from other views
   useEffect(() => {
      const onOpenAdvisorEvent = (e) => {
         const sec = e && e.detail && e.detail.sector ? e.detail.sector : 'tirupati';
         openAdvisor(sec);
      };
      const onOpenBookingEvent = (e) => {
         const sec = e && e.detail && e.detail.sector ? e.detail.sector : 'tirupati';
         openBooking(sec);
      };
      window.addEventListener('darshan:open-advisor', onOpenAdvisorEvent);
      window.addEventListener('darshan:open-booking', onOpenBookingEvent);
      return () => {
         window.removeEventListener('darshan:open-advisor', onOpenAdvisorEvent);
         window.removeEventListener('darshan:open-booking', onOpenBookingEvent);
      };
   }, []);

   const sectors = [
      {
         id: 'tirupati',
         num: '01',
         name: 'Tirupati',
         subtitle: 'Srivari Tactical Hub',
         location: 'Seshachalam Hills',
         description: 'Strategic AI-Powered Hub for Lord Venkateswara Darshan Management. Real-time queue optimization and vision scanning.',
         color: 'from-yellow-500/20 to-transparent',
         accent: '#eab308',
         godIcon: TirupatiIcon
      },
      {
         id: 'vijayawada',
         num: '02',
         name: 'Vijayawada',
         subtitle: 'Kanaka Durga',
         location: 'Indrakeeladri Hill',
         description: 'Tactical Mission Hub for Kanaka Durga Temple Navigation. Real-time Indrakeeladri hill traffic intelligence.',
         color: 'from-emerald-500/20 to-transparent',
         accent: '#10b981',
         godIcon: VijayawadaIcon
      },
      {
         id: 'srisailam',
         num: '03',
         name: 'Srisailam',
         subtitle: 'Nallamala Sentinel',
         location: 'Nallamala Forests',
         description: 'Strategic Hub for Mallikarjuna Jyotirlinga. Specialized in Forest Gate logistics and ropeway telemetry.',
         color: 'from-orange-500/20 to-transparent',
         accent: '#f97316',
         godIcon: SrisailamIcon
      },
      {
         id: 'simhachalam',
         num: '04',
         name: 'Simhachalam',
         subtitle: 'Simhadri',
         location: 'Simhagiri Hill',
         description: 'Tactical Hub for Narasimha Swamy. Precision crowd control and shuttle turnaround monitoring.',
         color: 'from-amber-400/20 to-transparent',
         accent: '#fbbf24',
         godIcon: SimhachalamIcon
      },
      {
         id: 'annavaram',
         num: '05',
         name: 'Annavaram',
         subtitle: 'Ratnagiri Matrix',
         location: 'Ratnagiri Hill',
         description: 'Strategic Hub for Satyanarayana Swamy. Real-time Vratam hall logistics and Pampa river status.',
         color: 'from-blue-500/20 to-transparent',
         accent: '#3b82f6',
         godIcon: AnnavaramIcon
      },
      {
         id: 'sabarimala',
         num: '06',
         name: 'Sabarimala',
         subtitle: 'Ayyappa Grid',
         location: 'Periyar, Kerala',
         description: 'Mission Hub for Ayyappa. Specialized in 18-Steps telemetry and Pamba-to-Sannidhanam trek tracking.',
         color: 'from-teal-500/20 to-transparent',
         accent: '#14b8a6',
         godIcon: SabarimalaIcon
      },
      {
         id: 'madurai_meenakshi',
         num: '07',
         name: 'Madurai',
         subtitle: 'Meenakshi',
         location: 'Vaigai River',
         description: 'Strategic Hub for Meenakshi Amman Temple. Real-time crowd flow analysis for all 14 gopurams.',
         color: 'from-pink-500/20 to-transparent',
         accent: '#ec4899',
         godIcon: VijayawadaIcon
      },
      {
         id: 'varanasi_kashi',
         num: '08',
         name: 'Varanasi',
         subtitle: 'Kashi Vishwanath Hub',
         location: 'Ganges River',
         description: 'Mission Hub for Kashi Vishwanath. Precision telemetry for ghat crowd density and temple queue lines.',
         color: 'from-indigo-500/20 to-transparent',
         accent: '#6366f1',
         godIcon: SrisailamIcon
      },
      {
         id: 'puri_jagannath',
         num: '09',
         name: 'Puri',
         subtitle: 'Jagannath',
         location: 'Bay of Bengal',
         description: 'Tactical Hub for Jagannath Temple. Real-time Ratha Yatra path analysis and daily darshan metrics.',
         color: 'from-amber-500/20 to-transparent',
         accent: '#f59e0b',
         godIcon: TirupatiIcon
      },
      {
         id: 'kedarnath',
         num: '10',
         name: 'Kedarnath',
         subtitle: 'Himalayan',
         location: 'Garhwal Himalayas',
         description: 'High-Altitude Mission Hub. Real-time trekking route analysis and extreme weather telemetry.',
         color: 'from-slate-500/20 to-transparent',
         accent: '#cbd5e1',
         godIcon: SrisailamIcon
      },
      {
         id: 'badrinath',
         num: '11',
         name: 'Badrinath',
         subtitle: 'Vishnu',
         location: 'Alaknanda River',
         description: 'Strategic Hub for Badrinath. Live darshan metrics and Mana village connectivity status.',
         color: 'from-orange-500/20 to-transparent',
         accent: '#fb923c',
         godIcon: TirupatiIcon
      },
      {
         id: 'somnath',
         num: '12',
         name: 'Somnath',
         subtitle: 'Jyotirlinga',
         location: 'Prabhas Patan',
         description: 'Coastal Tactical Hub. Real-time Arabian Sea weather telemetry and temple crowd density.',
         color: 'from-cyan-500/20 to-transparent',
         accent: '#22d3ee',
         godIcon: SrisailamIcon
      }
   ];

   const templeGeoPoints = [
      { id: 'badrinath', name: 'Badrinath', lat: 30.7433, lng: 79.4938, color: '#fb923c', health: '92% OK', labelDirection: 'bottom' },
      { id: 'kedarnath', name: 'Kedarnath', lat: 30.7352, lng: 79.0669, color: '#cbd5e1', health: '92% OK', labelDirection: 'bottom' },
      { id: 'varanasi_kashi', name: 'Varanasi', lat: 25.3176, lng: 82.9739, color: '#6366f1', health: '92% OK', labelDirection: 'bottom' },
      { id: 'somnath', name: 'Somnath', lat: 20.888, lng: 70.4012, color: '#22d3ee', health: '92% OK', labelDirection: 'right' },
      { id: 'puri_jagannath', name: 'Puri', lat: 19.8049, lng: 85.8186, color: '#f59e0b', health: '92% OK', labelDirection: 'left' },
      { id: 'simhachalam', name: 'Simhachalam', lat: 17.7669, lng: 83.2527, color: '#fbbf24', health: '92% OK', labelDirection: 'left' },
      { id: 'annavaram', name: 'Annavaram', lat: 17.2733, lng: 82.401, color: '#3b82f6', health: '92% OK', labelDirection: 'left' },
      { id: 'vijayawada', name: 'Vijayawada', lat: 16.5062, lng: 80.648, color: '#10b981', health: '92% OK', labelDirection: 'left' },
      { id: 'srisailam', name: 'Srisailam', lat: 16.0718, lng: 78.8689, color: '#f97316', health: '92% OK', labelDirection: 'left' },
      { id: 'tirupati', name: 'Tirupati', lat: 13.6833, lng: 79.3474, color: '#eab308', health: '92% OK', labelDirection: 'top' },
      { id: 'madurai_meenakshi', name: 'Madurai', lat: 9.9195, lng: 78.1193, color: '#ec4899', health: '92% OK', labelDirection: 'top' },
      { id: 'sabarimala', name: 'Sabarimala', lat: 9.4326, lng: 77.091, color: '#14b8a6', health: '92% OK', labelDirection: 'top' }
   ];

   const hubIds = sectors.map(s => s.id);
   const totalHubs = hubIds.length;
   const knownWaits = hubIds
      .map(id => Number(liveStats?.[id]?.darshan_metrics?.free_waiting?.value))
      .filter(v => Number.isFinite(v));
   const avgWait = knownWaits.length ? (knownWaits.reduce((a, b) => a + b, 0) / knownWaits.length).toFixed(1) : '--';
   const busiestHubId = hubIds.reduce((maxId, id) => {
      const curr = Number(liveStats?.[id]?.darshan_metrics?.free_waiting?.value) || -1;
      const max = Number(liveStats?.[maxId]?.darshan_metrics?.free_waiting?.value) || -1;
      return curr > max ? id : maxId;
   }, hubIds[0]);
   const busiestHub = sectors.find(s => s.id === busiestHubId)?.name || 'Tirupati';
   const healthyGridCount = hubIds.filter(id => Number(liveStats?.[id]?.grid_health) >= 85).length;
   const now = new Date();
   const nowMinutes = now.getHours() * 60 + now.getMinutes();
   const todayWindows = [
      { key: 'brahma', title: 'Brahma Muhurta', start: 4 * 60, end: 5 * 60 + 30 },
      { key: 'morning', title: 'Morning Darshan', start: 6 * 60, end: 8 * 60 + 30 },
      { key: 'madhyahna', title: 'Madhyahna Seva', start: 11 * 60 + 30, end: 13 * 60 },
      { key: 'sandhya', title: 'Sandhya Deepam', start: 17 * 60 + 30, end: 19 * 60 + 30 }
   ];
   const formatWindowTime = (mins) => {
      const h24 = Math.floor(mins / 60);
      const m = mins % 60;
      const period = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 || 12;
      return `${h12}:${String(m).padStart(2, '0')} ${period}`;
   };
   const activeWindow = todayWindows.find(w => nowMinutes >= w.start && nowMinutes <= w.end) || null;
   const upcomingWindows = todayWindows
      .filter(w => w.end >= nowMinutes)
      .slice(0, 3)
      .map(w => ({ ...w, range: `${formatWindowTime(w.start)} - ${formatWindowTime(w.end)}` }));
   const fastestHubs = hubIds
      .map(id => ({
         id,
         name: sectors.find(s => s.id === id)?.name || id,
         wait: Number(liveStats?.[id]?.darshan_metrics?.free_waiting?.value),
         crowd: liveStats?.[id]?.traffic_intelligence?.up_ghat?.status || 'UNKNOWN'
      }))
      .filter(h => Number.isFinite(h.wait))
      .sort((a, b) => a.wait - b.wait)
      .slice(0, 3);
   const queueLineFromWait = (wait) => {
      if (!Number.isFinite(wait)) return 'Unknown';
      if (wait <= 2) return 'Short';
      if (wait <= 4) return 'Medium';
      if (wait <= 6) return 'Long';
      return 'Very Long';
   };
   const crowdBadge = (status) => {
      if (status === 'HEAVY') return { label: 'Heavy', cls: 'text-rose-700 bg-rose-50 border-rose-200' };
      if (status === 'FLOWING' || status === 'OPTIMAL') return { label: 'Smooth', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      if (status === 'LIMITED' || status === 'NORMAL') return { label: 'Moderate', cls: 'text-amber-700 bg-amber-50 border-amber-200' };
      return { label: 'Unknown', cls: 'text-slate-600 bg-slate-50 border-slate-200' };
   };
   const normalizeHubWait = (value) => {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      if (n < 0 || n > 36) return null;
      return n;
   };
   const normalizeWaitOrderForDisplay = (freeWait, ticketWait) => {
      if (Number.isFinite(freeWait) && Number.isFinite(ticketWait) && freeWait < ticketWait) {
         return { freeWait: ticketWait, ticketWait: freeWait };
      }
      return { freeWait, ticketWait };
   };
   const allHubLiveStatus = hubIds.map(id => {
      const hub = sectors.find(s => s.id === id);
      const hubData = liveStats?.[id] || {};
      const freeWaitRaw = normalizeHubWait(hubData?.darshan_metrics?.free_waiting?.value);
      const ticketWaitRaw = normalizeHubWait(hubData?.darshan_metrics?.ticket_waiting?.value);
      const { freeWait, ticketWait } = normalizeWaitOrderForDisplay(freeWaitRaw, ticketWaitRaw);
      const crowdRaw = liveStats?.[id]?.traffic_intelligence?.up_ghat?.status || 'UNKNOWN';
      const availability = hubData?.availability || (hubData?.isLive ? 'live' : 'unavailable');
      const isAiLive = hubData?.ai_inferred === true;
      const liveBadge = availability === 'unavailable'
         ? { label: 'Offline', cls: 'text-rose-700 bg-rose-50 border-rose-200' }
         : isAiLive
            ? { label: 'AI Live', cls: 'text-indigo-700 bg-indigo-50 border-indigo-200' }
            : { label: 'Live', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      return {
         id,
         name: hub?.name || id,
         freeWait,
         ticketWait,
         queueLine: queueLineFromWait(freeWait),
         crowd: crowdBadge(crowdRaw),
         liveBadge
      };
   });
   const heavyTrafficCount = hubIds.filter(id => liveStats?.[id]?.traffic_intelligence?.up_ghat?.status === 'HEAVY').length;
   const lowHealthCount = hubIds.filter(id => Number(liveStats?.[id]?.grid_health) < 80).length;
   const heavyTrafficHubNames = hubIds
      .filter(id => liveStats?.[id]?.traffic_intelligence?.up_ghat?.status === 'HEAVY')
      .map(id => sectors.find(s => s.id === id)?.name || id);
   const lowHealthHubNames = hubIds
      .filter(id => Number(liveStats?.[id]?.grid_health) < 80)
      .map(id => sectors.find(s => s.id === id)?.name || id);
   const safetyAlerts = [];
   if (heavyTrafficCount > 0) {
      safetyAlerts.push({
         key: 'traffic',
         tone: 'amber',
         title: 'Traffic Caution',
         text: `${heavyTrafficCount} hub${heavyTrafficCount > 1 ? 's' : ''} reporting heavy approach traffic.`,
         severity: 'High',
         hubs: heavyTrafficHubNames,
         recommendations: [
            'Use alternate route and start 45-60 minutes early.',
            'Prefer least busy hub from Top 3 Fastest Hubs for today.',
            'Monitor live wait updates before leaving.'
         ]
      });
   }
   if (lowHealthCount > 0) {
      safetyAlerts.push({
         key: 'grid',
         tone: 'rose',
         title: 'Grid Watch',
         text: `${lowHealthCount} hub${lowHealthCount > 1 ? 's' : ''} below 80% grid health. Prefer backup planning.`,
         severity: 'Medium',
         hubs: lowHealthHubNames,
         recommendations: [
            'Keep offline backup of booking and route details.',
            'Avoid last-minute slot changes for affected hubs.',
            'Use Mission Control for latest recovery status.'
         ]
      });
   }
   if (mapWeather?.wind_speed_10m >= 25) {
      safetyAlerts.push({
         key: 'weather',
         tone: 'sky',
         title: 'Weather Advisory',
         text: `High wind detected near map focus (${Math.round(mapWeather.wind_speed_10m)} km/h).`,
         severity: 'Medium',
         hubs: ['Map Focus Area'],
         recommendations: [
            'Carry rain/wind protection and hydration.',
            'Avoid exposed queue zones when gusts are strong.',
            'Check weather overlays before travel.'
         ]
      });
   }
   if (safetyAlerts.length === 0) {
      safetyAlerts.push({
         key: 'ok',
         tone: 'emerald',
         title: 'Pilgrim Safety OK',
         text: 'No active disruptions detected across monitored hubs.',
         severity: 'Low',
         hubs: ['All monitored hubs'],
         recommendations: [
            'Proceed with normal travel plan.',
            'Keep checking live wait updates every 20-30 minutes.',
            'Use Smart Fill for best slot selection.'
         ]
      });
   }
   const selectedSafetyAlert = safetyAlerts.find(a => a.key === selectedSafetyAlertKey) || null;

      const handleMapSearch = async (explicitQuery = null, options = {}) => {
          const { preferHubMatch = true, enableAutoRoute = true } = options;
         const query = String(explicitQuery ?? mapSearchQuery).trim();
          if (!query) return { ok: false, poiCount: 0 };
         const poiKeywordRegex = /(temples?|hospitals?|restaurants?|hotels?|petrol\s*pumps?|fuel\s*stations?|atms?|pharmacies?|bus\s*stands?|railway\s*stations?|malls?|parks?|lodges?|parking|toilets?|restrooms?)/i;
         const isPoiSearch = poiKeywordRegex.test(query);
          setMapAutoRouteEnabled(enableAutoRoute);
          if (!enableAutoRoute) {
             setMapRoutePreview(null);
             setMapRouteError('');
          }

         if (!isPoiSearch) {
            setMapPoiPins([]);
            setSelectedMapPoiKey(null);
            setMapFitBounds(null);
         }

       // 1. Prioritize known temple hubs for instant local zoom.
         const localHubMatch = (preferHubMatch && !isPoiSearch) ? templeGeoPoints.find(t =>
          t.name.toLowerCase().includes(query.toLowerCase()) ||
          t.id.replaceAll('_', ' ').includes(query.toLowerCase()) ||
          query.toLowerCase().includes(t.name.toLowerCase())
          ) : null;
       if (localHubMatch) {
          setMapSearchError('');
         setMapPoiPins([]);
             setSelectedMapPoiKey(null);
             setMapFitBounds(null);
          setMapTarget({ center: [localHubMatch.lat, localHubMatch.lng], zoom: 12 });
          setMapSearchPin({ lat: localHubMatch.lat, lng: localHubMatch.lng, label: localHubMatch.name });
          return { ok: true, poiCount: 0 };
       }

       // 2. Search locally in all DISCOVERY_DATA temples
       const cleanWordList = (str) => {
          return str.toLowerCase()
             .replace(/[^a-z0-9\s]/g, '')
             .split(/\s+/)
         .filter(w => w && !['sri', 'swamy', 'temple', 'devalayam', 'mandir', 'kovil', 'devasthanam', 'andhra', 'pradesh', 'kerala', 'tamil', 'nadu', 'uttar', 'odisha', 'gujarat', 'uttarakhand', 'in', 'at', 'near', 'nearby', 'around', 'me', 'my', 'current', 'location'].includes(w));
       };

       const queryWords = cleanWordList(query);
      if (!isPoiSearch && queryWords.length > 0) {
          const allTemples = Object.entries(DISCOVERY_DATA).flatMap(([sector, list]) =>
             list.map(t => ({ ...t, sector }))
          );

          let bestMatch = null;
          let maxOverlap = 0;

          for (const temple of allTemples) {
             const templeWords = cleanWordList(temple.name);
             const cityMeta = SECTOR_META[temple.sector];
             if (cityMeta && cityMeta.city) {
                templeWords.push(...cleanWordList(cityMeta.city));
             }

             // Count overlapping words
             const overlapCount = templeWords.filter(tw => 
                queryWords.some(qw => qw.includes(tw) || tw.includes(qw))
             ).length;

             if (overlapCount > maxOverlap && overlapCount >= 1) {
                maxOverlap = overlapCount;
                bestMatch = temple;
             }
          }

          const minOverlap = queryWords.length >= 2 ? 2 : 1;
          if (bestMatch && maxOverlap >= minOverlap) {
             setMapSearchError('');
             setMapPoiPins([]);
             setSelectedMapPoiKey(null);
             setMapFitBounds(null);
             setMapTarget({ center: [bestMatch.coords[0], bestMatch.coords[1]], zoom: 13 });
             setMapSearchPin({ lat: bestMatch.coords[0], lng: bestMatch.coords[1], label: bestMatch.name });
             return { ok: true, poiCount: 0 };
          }
       }

       // 3. Nominatim geocode search
       setMapSearchLoading(true);
       setMapSearchError('');
       
       const tryNominatimFetch = async (searchQuery) => {
         if (isPoiSearch) {
            try {
               const poiRes = await fetch(`${API_BASE}/api/search/poi?q=${encodeURIComponent(searchQuery)}&limit=20`, {
                  headers: {
                     'Accept': 'application/json'
                  }
               });
               if (poiRes.ok) {
                  const poiData = await poiRes.json();
                  if (Array.isArray(poiData?.results) && poiData.results.length > 0) {
                     return poiData.results.map((item) => ({
                        lat: item.lat,
                        lon: item.lon,
                        display_name: item.display_name || item.name || searchQuery,
                        name: item.name || item.display_name || searchQuery,
                        _poiType: item.type || '',
                        _poiClass: item.class || ''
                     }));
                  }
               }
            } catch (_) {
               // Fall through to direct provider fetch.
            }
         }

          const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=5&q=${encodeURIComponent(searchQuery)}`;
          const response = await fetch(url, {
             headers: {
                'Accept': 'application/json',
                'User-Agent': 'Darshnam_AI_App' // Identify the app to avoid generic block/403
             }
          });
          if (!response.ok) throw new Error('Search service unavailable');
          return await response.json();
       };

       try {
          let results = await tryNominatimFetch(query);
          
          // Fallback if specific search failed – try query simplification (strip common filler words)
          if ((!Array.isArray(results) || results.length === 0) && queryWords.length > 0) {
             const simplifiedQuery = queryWords.join(' ');
             try {
                results = await tryNominatimFetch(simplifiedQuery);
             } catch (_) {
                // Ignore fallback error
             }
          }

          if (!Array.isArray(results) || results.length === 0) {
             setMapSearchError('Location not found in India');
             return { ok: false, poiCount: 0 };
          }

          // Prefer a direct or near-direct display-name match when available.
          const normalizedQuery = query.toLowerCase();
          const best = results.find((r) => {
             const label = String(r.display_name || '').toLowerCase();
             return label.startsWith(normalizedQuery) || label.includes(`${normalizedQuery},`);
          }) || results[0];
          const lat = Number(best.lat);
          const lng = Number(best.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
             setMapSearchError('Invalid location coordinates');
             return { ok: false, poiCount: 0 };
          }

          let poiCount = 0;

          if (isPoiSearch) {
             const pois = results
                .map((item) => {
                   const poiLat = Number(item.lat);
                   const poiLng = Number(item.lon);
                   if (!Number.isFinite(poiLat) || !Number.isFinite(poiLng)) return null;
                   const label = item.display_name || item.name || query;
                   const category = detectPoiCategory(query, label, item._poiType || item.type || '', item._poiClass || item.class || '');
                   return { lat: poiLat, lng: poiLng, label, category };
                })
                .filter(Boolean)
                .slice(0, 20);

             setMapPoiPins(pois);
             setSelectedMapPoiKey(pois[0] ? getPoiKey(pois[0]) : null);
             setMapFitBounds(pois.length > 1 ? pois.map((poi) => [poi.lat, poi.lng]) : null);
             poiCount = pois.length;
          } else {
             setMapPoiPins([]);
             setSelectedMapPoiKey(null);
             setMapFitBounds(null);
          }

          setMapTarget({ center: [lat, lng], zoom: 13 });
          setMapSearchPin({ lat, lng, label: best.display_name || query });
          setMapRouteError('');
          return { ok: true, poiCount };
       } catch (err) {
          setMapSearchError('Could not search right now');
          return { ok: false, poiCount: 0 };
       } finally {
          setMapSearchLoading(false);
       }
    };

   useEffect(() => {
      const query = mapSearchQuery.trim();
      if (!query) {
         setMapDynamicSuggestions([]);
         setMapSuggestionsLoading(false);
         return;
      }

      let cancelled = false;
      const timer = setTimeout(async () => {
         try {
            setMapSuggestionsLoading(true);
            const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=6&q=${encodeURIComponent(query)}`;
            const response = await fetch(url, {
               headers: {
                  'Accept': 'application/json',
                  'User-Agent': 'Darshnam_AI_App'
               }
            });
            if (!response.ok) throw new Error('Suggestion lookup failed');

            const data = await response.json();
            if (cancelled) return;

            const seen = new Set();
            const dynamic = (Array.isArray(data) ? data : [])
               .map((item) => {
                  const lat = Number(item.lat);
                  const lng = Number(item.lon);
                  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
                  const label = item.display_name || item.name || 'Unknown location';
                  const dedupeKey = `${label.toLowerCase()}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
                  if (seen.has(dedupeKey)) return null;
                  seen.add(dedupeKey);
                  return { label, lat, lng };
               })
               .filter(Boolean);

            setMapDynamicSuggestions(dynamic);
         } catch (_) {
            if (!cancelled) setMapDynamicSuggestions([]);
         } finally {
            if (!cancelled) setMapSuggestionsLoading(false);
         }
      }, 250);

      return () => {
         cancelled = true;
         clearTimeout(timer);
      };
   }, [mapSearchQuery]);

   const resetMapToIndia = () => {
      setMapSearchError('');
      setMapTarget({ center: [22.8, 79.0], zoom: 5 });
      setMapFitBounds(null);
      setMapSearchPin(null);
      setMapPoiPins([]);
      setSelectedMapPoiKey(null);
      setMapRoutePreview(null);
      setMapRouteError('');
      setTrafficTileUnsupported(false);
      setRadarTileUnsupported(false);
   };

   const getTrafficMeta = (status) => {
      if (status === 'HEAVY') return { label: 'Heavy', color: '#ef4444', radius: 22 };
      if (status === 'FLOWING' || status === 'OPTIMAL') return { label: 'Smooth', color: '#10b981', radius: 15 };
      if (status === 'LIMITED' || status === 'NORMAL') return { label: 'Limited', color: '#f59e0b', radius: 18 };
      return { label: 'Unknown', color: '#94a3b8', radius: 14 };
   };

   useEffect(() => {
      setMapCenter(mapTarget.center);
      setMapZoom(mapTarget.zoom);
   }, [mapTarget]);

   useEffect(() => {
      let cancelled = false;

      const buildRoutePreview = async () => {
         if (!mapAutoRouteEnabled) {
            setMapRoutePreview(null);
            setMapRouteError('');
            return;
         }

         if (!mapSearchPin || !Number.isFinite(mapSearchPin.lat) || !Number.isFinite(mapSearchPin.lng)) {
            setMapRoutePreview(null);
            setMapRouteError('');
            return;
         }

         setMapRouteLoading(true);
         setMapRouteError('');

         try {
            let origin = mapUserLocation;
            if (!origin) {
               origin = await getCurrentPositionAsync();
               if (cancelled) return;
               setMapUserLocation(origin);
            }

            const [fromLat, fromLng] = origin;
            const toLat = mapSearchPin.lat;
            const toLng = mapSearchPin.lng;
            const isSamePoint = Math.abs(fromLat - toLat) < 0.0001 && Math.abs(fromLng - toLng) < 0.0001;

            if (isSamePoint) {
               setMapRoutePreview(null);
               setMapRouteError('You are already at this location.');
               return;
            }

            const routeMode = getInternalRouteMode(mapTravelMode);
            const route = await fetchRoadRoute([[fromLat, fromLng], [toLat, toLng]], routeMode, '');
            if (cancelled) return;

            if (route && Array.isArray(route.coordinates) && route.coordinates.length > 1) {
               setMapRoutePreview(route);
            } else {
               setMapRoutePreview(null);
               setMapRouteError('Route preview unavailable for this point.');
            }
         } catch (_) {
            if (!cancelled) {
               setMapRoutePreview(null);
               setMapRouteError('Enable location to preview route from your current position.');
            }
         } finally {
            if (!cancelled) setMapRouteLoading(false);
         }
      };

      buildRoutePreview();

      return () => {
         cancelled = true;
      };
   }, [mapSearchPin, mapTravelMode, mapAutoRouteEnabled]);

   const routePreviewTopSteps = useMemo(() => {
      if (!mapRoutePreview || !Array.isArray(mapRoutePreview.steps)) return [];

      return mapRoutePreview.steps
         .map((step, idx) => {
            const distanceMeters = Number(step?.distance);
            const distanceLabel = Number.isFinite(distanceMeters)
               ? (distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)} km` : `${Math.round(distanceMeters)} m`)
               : null;

            const maneuverText = step?.maneuver?.instruction || step?.instruction || step?.name || step?.summary || null;
            const type = String(step?.maneuver?.type || '').toLowerCase();
            const modifier = String(step?.maneuver?.modifier || '').toLowerCase();

            let fallback = 'Continue straight';
            if (type === 'turn' && modifier) fallback = `Turn ${modifier}`;
            else if (type === 'roundabout') fallback = 'Enter roundabout';
            else if (type === 'depart') fallback = 'Start route';
            else if (type === 'arrive') fallback = 'Arrive at destination';

            return {
               id: `${idx}-${maneuverText || fallback}`,
               text: maneuverText || fallback,
               distance: distanceLabel
            };
         })
         .filter((s) => s.text)
         .slice(0, 3);
   }, [mapRoutePreview]);

   const routeSourceMeta = useMemo(() => {
      const src = String(mapRoutePreview?.source || '').toUpperCase();
      if (!src) return null;
      if (src.includes('FALLBACK_STRAIGHT')) {
         return { label: 'Route Source: Straight Fallback', cls: 'text-amber-700 bg-amber-50 border-amber-200' };
      }
      if (src.includes('OSRM')) {
         return { label: 'Route Source: OSRM Fallback', cls: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
      }
      return { label: 'Route Source: Backend', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
   }, [mapRoutePreview]);

   const isRadarZoomSupported = mapZoom <= 10;
   const isGoogleTrafficZoomSupported = mapZoom >= 11;

   useEffect(() => {
      let cancelled = false;
      const loadRadarSource = async () => {
         try {
            const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
            if (!response.ok) throw new Error('Radar source unavailable');
            const data = await response.json();
            const host = data?.host;
            const lastPast = data?.radar?.past?.[data.radar.past.length - 1]?.path;
            if (!cancelled && host && lastPast) {
               setRadarTileUrl(`${host}${lastPast}/256/{z}/{x}/{y}/2/1_1.png`);
            }
         } catch (_) {
            if (!cancelled) setRadarTileUrl(null);
         }
      };

      loadRadarSource();
      return () => {
         cancelled = true;
      };
   }, []);

   useEffect(() => {
      if (!showMapWeather || !mapCenter || mapCenter.length !== 2) return;

      const allowExternalDevApis = String(import.meta.env.VITE_ENABLE_EXTERNAL_DEV_APIS || '').toLowerCase() === 'true';
      if (import.meta.env.DEV && !allowExternalDevApis) {
         setMapWeather(null);
         return;
      }

      let cancelled = false;
      const fetchWeather = async () => {
         try {
            const [lat, lng] = mapCenter;
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,wind_speed_10m,weather_code`;
            const response = await fetch(url);
            if (!response.ok) return;
            const data = await response.json();
            if (!cancelled) {
               setMapWeather(data?.current || null);
            }
         } catch (_) {
            if (!cancelled) setMapWeather(null);
         }
      };

      fetchWeather();
      return () => {
         cancelled = true;
      };
   }, [showMapWeather, mapCenter]);

   const handleUseCurrentLocation = () => {
      if (!navigator.geolocation) {
         setMapSearchError('Location not supported on this device');
         return;
      }

      setMapSearchError('');
      setMapSearchLoading(true);
      navigator.geolocation.getCurrentPosition(
         (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            setMapUserLocation([lat, lng]);
            focusMapLocation({ lat, lng, label: 'Current Location', zoom: 13, resolveAddress: false });
            setMapSearchLoading(false);
         },
         () => {
            setMapSearchError('Unable to get your location');
            setMapSearchLoading(false);
         },
         { enableHighAccuracy: true, timeout: 8000 }
      );
   };

   const handleOpenGoogleMapsNavigation = () => {
      if (!mapSearchPin || !Number.isFinite(mapSearchPin.lat) || !Number.isFinite(mapSearchPin.lng)) {
         setMapRouteError('Select a destination first to open navigation.');
         return;
      }

      const destination = `${mapSearchPin.lat},${mapSearchPin.lng}`;
      const origin = Array.isArray(mapUserLocation) && mapUserLocation.length === 2
         ? `${mapUserLocation[0]},${mapUserLocation[1]}`
         : null;
      const travelMode = mapTravelMode === 'walking' ? 'walking' : mapTravelMode === 'bicycling' ? 'bicycling' : 'driving';

      const url = origin
         ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=${travelMode}`
         : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=${travelMode}`;

      window.open(url, '_blank', 'noopener,noreferrer');
   };

   const clearMapRoute = () => {
      setMapRoutePreview(null);
      setMapRouteError('');
      if (mapSearchPin && Number.isFinite(mapSearchPin.lat) && Number.isFinite(mapSearchPin.lng)) {
         setMapTarget({ center: [mapSearchPin.lat, mapSearchPin.lng], zoom: Math.max(mapZoom, 12) });
      }
   };

   const pushAskMapsHistory = (queryText) => {
      const q = String(queryText || '').trim();
      if (!q) return;
      setAskMapsHistory((prev) => {
         const next = [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())];
         return next.slice(0, 10);
      });
   };

   useEffect(() => {
      try {
         const raw = localStorage.getItem(ASK_MAPS_HISTORY_KEY);
         if (!raw) return;
         const parsed = JSON.parse(raw);
         if (!Array.isArray(parsed)) return;
         const normalized = parsed
            .map((x) => String(x || '').trim())
            .filter(Boolean)
            .slice(0, 10);
         setAskMapsHistory(normalized);
      } catch (_) {
         // Ignore malformed localStorage payloads
      }
   }, []);

   useEffect(() => {
      try {
         localStorage.setItem(ASK_MAPS_HISTORY_KEY, JSON.stringify(askMapsHistory.slice(0, 10)));
      } catch (_) {
         // Ignore storage errors (private mode/quota)
      }
   }, [askMapsHistory]);

   const handleAskMapsVoiceCommand = async (rawTranscript) => {
      const transcript = String(rawTranscript || '').trim();
      if (!transcript) return;
      pushAskMapsHistory(transcript);

      const q = transcript.toLowerCase();
      setMapVoiceStatus(`Heard: "${transcript}"`);

      const knownPlaces = [
         ...templeGeoPoints.map((t) => ({ label: t.name, lat: t.lat, lng: t.lng, zoom: 12 })),
         { label: 'Vijayawada', lat: 16.5062, lng: 80.6480, zoom: 12 },
         { label: 'Hyderabad', lat: 17.3850, lng: 78.4867, zoom: 11 },
         { label: 'Chennai', lat: 13.0827, lng: 80.2707, zoom: 11 },
         { label: 'Bengaluru', lat: 12.9716, lng: 77.5946, zoom: 11 },
         { label: 'Mumbai', lat: 19.0760, lng: 72.8777, zoom: 11 },
         { label: 'Delhi', lat: 28.6139, lng: 77.2090, zoom: 11 },
         { label: 'Kolkata', lat: 22.5726, lng: 88.3639, zoom: 11 }
      ];

      const matchedPlace = knownPlaces.find((p) => {
         const place = p.label.toLowerCase();
         return q.includes(place) || place.includes(q);
      }) || null;

      // Travel mode intent
      if (/(walk|walking|on foot)/i.test(q)) {
         setMapTravelMode('walking');
      } else if (/(bike|bicycle|cycling|cycle)/i.test(q)) {
         setMapTravelMode('bicycling');
      } else if (/(drive|driving|car)/i.test(q)) {
         setMapTravelMode('driving');
      }

      // Toggle map layers and weather overlays
      if (/(show weather|weather on|enable weather|weather update)/i.test(q)) {
         setShowMapWeather(true);
         setMapVoiceStatus('Weather overlay enabled.');
         return;
      }
      if (/(hide weather|weather off|disable weather)/i.test(q)) {
         setShowMapWeather(false);
         setMapVoiceStatus('Weather overlay disabled.');
         return;
      }
      if (/(show radar|radar on|enable radar|rain radar)/i.test(q)) {
         setShowMapWeather(true);
         setShowWeatherRadar(true);
         setMapVoiceStatus('Rain radar enabled.');
         return;
      }
      if (/(hide radar|radar off|disable radar)/i.test(q)) {
         setShowWeatherRadar(false);
         setMapVoiceStatus('Rain radar disabled.');
         return;
      }
      if (/(satellite|satelite)/i.test(q)) {
         setMapBaseLayer('satellite');
         setShowGoogleTraffic(true);
         setMapVoiceStatus('Satellite map enabled.');
         return;
      }
      if (/(road map|normal map|default map|street map)/i.test(q)) {
         setMapBaseLayer('roads');
         setMapVoiceStatus('Road map enabled.');
         return;
      }

      // Weather for a specific place (e.g., "show weather in Vijayawada")
      const isWeatherIntent = /\bweather\b/i.test(q);
      if (isWeatherIntent && matchedPlace) {
         setShowMapWeather(true);
         setMapSearchQuery(matchedPlace.label);
         await focusMapLocation({
            lat: matchedPlace.lat,
            lng: matchedPlace.lng,
            label: matchedPlace.label,
            zoom: matchedPlace.zoom,
            resolveAddress: false,
            enableAutoRoute: false
         });
         setMapVoiceStatus(`Showing weather for ${matchedPlace.label}.`);
         return;
      }
      if (isWeatherIntent && !matchedPlace) {
         const weatherLocationMatch = transcript.match(/(?:in|at|for)\s+([a-zA-Z\s]+)/i);
         const weatherLocation = weatherLocationMatch?.[1]
            ? weatherLocationMatch[1].trim().replace(/\b(today|now|live|current|please|update)\b/gi, '').trim()
            : '';

         if (weatherLocation) {
            setShowMapWeather(true);
            setMapSearchQuery(weatherLocation);
            await handleMapSearch(weatherLocation, { preferHubMatch: false, enableAutoRoute: false });
            setMapVoiceStatus(`Showing weather for ${weatherLocation}.`);
            return;
         }
      }

      const isTrafficIntent = /(traffic|congestion|jam|area wise|area-wise|live traffic|traffic update)/i.test(q);

      if (isTrafficIntent) {
         setShowGoogleTraffic(true);
         setMapBaseLayer('roads');

         if (matchedPlace) {
            setMapSearchQuery(matchedPlace.label);
            await focusMapLocation({
               lat: matchedPlace.lat,
               lng: matchedPlace.lng,
               label: matchedPlace.label,
               zoom: matchedPlace.zoom,
               resolveAddress: false,
               enableAutoRoute: false
            });
            setMapVoiceStatus(`Showing live traffic for ${matchedPlace.label}. Area-wise traffic is visible on map roads.`);
            return;
         }

         // Try extracting a city/location phrase from natural query when no direct place match.
         const trafficLocation = transcript
            .replace(/show|present|today|live|traffic|update|area\s*wise|area-wise|me|for|in|at|on|please|status/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();

         if (trafficLocation) {
            setMapSearchQuery(trafficLocation);
            await handleMapSearch(trafficLocation, { enableAutoRoute: false });
            setShowGoogleTraffic(true);
            setMapBaseLayer('roads');
            setMapVoiceStatus(`Showing live traffic near ${trafficLocation}. Area-wise traffic is visible on map roads.`);
         } else {
            setMapVoiceStatus('Traffic layer is ON. Say a city name also, for example: show live traffic in Vijayawada.');
         }
         return;
      }

      // General POI intent (e.g., "show hospitals in Vijayawada", "find restaurants near me")
      const poiTokenMatch = q.match(/(temples?|hospitals?|restaurants?|hotels?|petrol pumps?|fuel stations?|atms?|pharmacies?|bus stands?|railway stations?|malls?|parks?|lodges?|parking|toilets?|restrooms?)/i);
      const isGeneralPoiIntent = !!poiTokenMatch && /(show|find|search|locate|nearest|nearby|near me|around|where)/i.test(q);
      if (isGeneralPoiIntent) {
         const poiRaw = poiTokenMatch[1].toLowerCase();
         const poiNormalized = poiRaw
            .replace(/stations?/, 'station')
            .replace(/stands?/, 'stand')
            .replace(/pumps?/, 'pump')
            .replace(/temples?/, 'temple')
            .replace(/hospitals?/, 'hospital')
            .replace(/restaurants?/, 'restaurant')
            .replace(/hotels?/, 'hotel')
            .replace(/atms?/, 'atm')
            .replace(/pharmacies?/, 'pharmacy')
            .replace(/toilets?|restrooms?/, 'toilet');

         let area = matchedPlace?.label || null;

         if (!area) {
            const inAtMatch = transcript.match(/(?:in|at|around)\s+([a-zA-Z\s]+)/i);
            if (inAtMatch && inAtMatch[1]) {
               area = inAtMatch[1].trim().replace(/\b(today|now|present|live|update|area wise|area-wise|please)\b/gi, '').trim();
            }
         }

         if (!area && /(near me|around me)/i.test(q)) {
            if (!mapUserLocation) {
               try {
                  const origin = await getCurrentPositionAsync();
                  setMapUserLocation(origin);
                  const label = await reverseGeocode(origin[0], origin[1]);
                  area = label || null;
               } catch (_) {
                  area = null;
               }
            } else {
               try {
                  area = await reverseGeocode(mapUserLocation[0], mapUserLocation[1]);
               } catch (_) {
                  area = null;
               }
            }
         }

         const poiQuery = area ? `${poiNormalized} in ${area}` : `${poiNormalized} near me`;
         setMapSearchQuery(poiQuery);
         const searchResult = await handleMapSearch(poiQuery, { preferHubMatch: false, enableAutoRoute: false });
         const countText = Number.isFinite(searchResult?.poiCount) && searchResult.poiCount > 0
            ? ` Found ${searchResult.poiCount} places.`
            : '';
         setMapVoiceStatus(`Showing ${poiNormalized}${area ? ` in ${area}` : ' near you'}.${countText}`);
         return;
      }

      if (q.includes('my location') || q.includes('current location') || q.includes('where am i')) {
         handleUseCurrentLocation();
         return;
      }
      if (/(open google maps|open maps|start navigation)/i.test(q)) {
         handleOpenGoogleMapsNavigation();
         return;
      }
      if (/(clear destination|remove destination|remove pin|clear pin)/i.test(q)) {
         setMapSearchPin(null);
         clearMapRoute();
         setMapVoiceStatus('Destination pin cleared.');
         return;
      }
      if (q.includes('clear route') || q.includes('remove route')) {
         clearMapRoute();
         setMapVoiceStatus('Route cleared.');
         return;
      }
      if (q.includes('show traffic') || q.includes('traffic on')) {
         setShowGoogleTraffic(true);
         return;
      }
      if (q.includes('hide traffic') || q.includes('traffic off')) {
         setShowGoogleTraffic(false);
         return;
      }
      if (q.includes('satellite')) {
         setMapBaseLayer('satellite');
         setShowGoogleTraffic(true);
         return;
      }
      if (q.includes('road map') || q.includes('normal map')) {
         setMapBaseLayer('roads');
         return;
      }
      if (q.includes('zoom in')) {
         setMapTarget((prev) => ({ ...prev, zoom: Math.min(19, (prev?.zoom || 5) + 1) }));
         setMapVoiceStatus('Zoomed in.');
         return;
      }
      if (q.includes('zoom out')) {
         setMapTarget((prev) => ({ ...prev, zoom: Math.max(4, (prev?.zoom || 5) - 1) }));
         setMapVoiceStatus('Zoomed out.');
         return;
      }
      if (q.includes('reset map') || q.includes('show india map') || q === 'india') {
         resetMapToIndia();
         setMapVoiceStatus('Map reset to India view.');
         return;
      }

      // Nearby search intent: hospitals, temples, restaurants, fuel, etc.
      const isNearbyIntent = /(nearby|near me|around me|close to me)/i.test(q);
      if (isNearbyIntent) {
         const poiMatch = q.match(/(temple|hospital|restaurant|hotel|petrol pump|fuel station|atm|pharmacy|bus stand|railway station|mall|park)/i);
         const poi = poiMatch ? poiMatch[1] : 'places';

         let anchor = matchedPlace?.label || null;
         if (!anchor && mapUserLocation) {
            try {
               const label = await reverseGeocode(mapUserLocation[0], mapUserLocation[1]);
               anchor = label || null;
            } catch (_) {
               anchor = null;
            }
         }

         if (!anchor && !mapUserLocation) {
            try {
               const origin = await getCurrentPositionAsync();
               setMapUserLocation(origin);
               const label = await reverseGeocode(origin[0], origin[1]);
               anchor = label || null;
            } catch (_) {
               // Continue with generic query fallback
            }
         }

         const nearbyQuery = anchor ? `${poi} near ${anchor}` : `${poi} near me`;
         setMapSearchQuery(nearbyQuery);
         await handleMapSearch(nearbyQuery);
         setMapVoiceStatus(`Showing ${poi} nearby${anchor ? ` ${anchor}` : ''}.`);
         return;
      }

      const isNavigateIntent = /^(navigate to|go to|take me to)\b/i.test(transcript);
      if (isNavigateIntent && !mapUserLocation) {
         try {
            const origin = await getCurrentPositionAsync();
            setMapUserLocation(origin);
         } catch (_) {
            setMapVoiceStatus('Location permission is needed for navigation start point.');
         }
      }

      const destination = transcript.replace(/^(navigate to|go to|take me to|find|search|show|locate)\s+/i, '').trim();
      const query = destination || transcript;
      setMapSearchQuery(query);
      await handleMapSearch(query, { enableAutoRoute: isNavigateIntent, preferHubMatch: true });

      if (isNavigateIntent) {
         setMapVoiceStatus(`Route prepared to ${query}. You can open Google Maps for turn-by-turn navigation.`);
      }
   };

   const handleStartAskMapsVoice = () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
         setMapVoiceStatus('Voice search is not supported on this browser.');
         return;
      }

      if (mapVoiceListening && mapVoiceRecognitionRef.current) {
         mapVoiceRecognitionRef.current.stop();
         return;
      }

      const recognition = new SpeechRecognition();
      mapVoiceRecognitionRef.current = recognition;
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
         setMapVoiceListening(true);
         setMapVoiceStatus('Listening... Say a place or map command.');
      };

      recognition.onerror = (event) => {
         setMapVoiceListening(false);
         if (event?.error === 'no-speech') {
            setMapVoiceStatus('No voice detected. Please try again.');
            return;
         }
         setMapVoiceStatus('Voice command failed. Please try again.');
      };

      recognition.onresult = async (event) => {
         const result = event?.results?.[0]?.[0]?.transcript || '';
         await handleAskMapsVoiceCommand(result);
      };

      recognition.onend = () => {
         setMapVoiceListening(false);
      };

      recognition.start();
   };

   const handleAskMapsSubmit = async () => {
      const text = askMapsInput.trim();
      if (!text) return;
      pushAskMapsHistory(text);
      await handleAskMapsVoiceCommand(text);
      setAskMapsInput('');
   };

   useEffect(() => {
      return () => {
         if (mapVoiceRecognitionRef.current) {
            mapVoiceRecognitionRef.current.stop();
            mapVoiceRecognitionRef.current = null;
         }
      };
   }, []);

   useEffect(() => {
      const onPointerDown = (event) => {
         const target = event.target;

         if (showAskMapsPanel) {
            const panelEl = askPanelRef.current;
            const openerEl = askPanelButtonRef.current;
            const clickedInsidePanel = panelEl && panelEl.contains(target);
            const clickedOpener = openerEl && openerEl.contains(target);
            if (!clickedInsidePanel && !clickedOpener) {
               setShowAskMapsPanel(false);
            }
         }

         if (showMobileMapOptions) {
            const menuEl = mobileOptionsMenuRef.current;
            const openerEl = mobileOptionsButtonRef.current;
            const clickedInsideMenu = menuEl && menuEl.contains(target);
            const clickedOpener = openerEl && openerEl.contains(target);
            if (!clickedInsideMenu && !clickedOpener) {
               setShowMobileMapOptions(false);
            }
         }
      };

      const onKeyDown = (event) => {
         if (event.key === 'Escape') {
            if (showAskMapsPanel) setShowAskMapsPanel(false);
            if (showMobileMapOptions) setShowMobileMapOptions(false);
         }
      };

      document.addEventListener('mousedown', onPointerDown);
      document.addEventListener('touchstart', onPointerDown, { passive: true });
      document.addEventListener('keydown', onKeyDown);

      return () => {
         document.removeEventListener('mousedown', onPointerDown);
         document.removeEventListener('touchstart', onPointerDown);
         document.removeEventListener('keydown', onKeyDown);
      };
   }, [showAskMapsPanel, showMobileMapOptions]);

   const mapSuggestions = (() => {
      const q = mapSearchQuery.trim().toLowerCase();
      if (!q) return [];
      const base = [
         ...templeGeoPoints.map(t => ({ label: t.name, lat: t.lat, lng: t.lng })),
         ...mapDynamicSuggestions
      ];
      const dedupe = new Set();
      return base
         .filter(x => x.label.toLowerCase().includes(q))
         .filter((item) => {
            const key = `${item.label.toLowerCase()}|${item.lat.toFixed(4)}|${item.lng.toFixed(4)}`;
            if (dedupe.has(key)) return false;
            dedupe.add(key);
            return true;
         })
         .slice(0, 8);
   })();

   const quickFindLocations = useMemo(() => [
      { label: 'Delhi', lat: 28.6139, lng: 77.2090, zoom: 11 },
      { label: 'Mumbai', lat: 19.0760, lng: 72.8777, zoom: 11 },
      { label: 'Bengaluru', lat: 12.9716, lng: 77.5946, zoom: 11 },
      { label: 'Chennai', lat: 13.0827, lng: 80.2707, zoom: 11 },
      { label: 'Kolkata', lat: 22.5726, lng: 88.3639, zoom: 11 },
      { label: 'Hyderabad', lat: 17.3850, lng: 78.4867, zoom: 11 },
      { label: 'Tirupati', lat: 13.6833, lng: 79.3474, zoom: 13 },
      { label: 'Varanasi', lat: 25.3176, lng: 82.9739, zoom: 13 }
   ], []);

   return (
      <div className="h-screen w-full bg-aurora-light flex flex-col items-center justify-start pt-24 pb-24 px-8 relative overflow-y-auto overflow-x-hidden sacred-scrollbar select-none">

         {/* ═══ SACRED TICKER BAR ═══ */}
         <div className="fixed top-0 left-0 right-0 h-14 sacred-header-bg z-[5000] flex items-center overflow-hidden">
            {/* Saffron left accent stripe */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 via-orange-500 to-amber-400" />
            <div className="animate-marquee whitespace-nowrap text-[10px] font-black uppercase tracking-[0.35em] flex gap-20 items-center px-14 text-slate-500">
               <span className="flex items-center gap-3 text-orange-600 bg-orange-50 px-4 py-1.5 rounded-full border border-orange-200 shadow-sm">
                  <Shield size={13} className="animate-pulse text-orange-500" />
                  All 12 Sacred Hubs Active
               </span>
               {sectors.map(s => (
                  <span
                     key={s.id}
                     onClick={() => handleHubSelect(s.id)}
                     className="flex items-center gap-3 group cursor-pointer hover:text-orange-600 transition-colors"
                  >
                     {(() => {
                        const st = liveStats?.[s.id];
                        const up = st?.traffic_intelligence?.up_ghat?.status;
                        const dot = up === 'HEAVY' ? 'bg-red-500' : up === 'FLOWING' || up === 'OPTIMAL' ? 'bg-emerald-500' : up === 'LIMITED' || up === 'NORMAL' ? 'bg-amber-500' : 'bg-slate-300';
                        const label = up === 'HEAVY' ? 'Busy' : up === 'FLOWING' || up === 'OPTIMAL' ? 'Smooth' : up === 'LIMITED' || up === 'NORMAL' ? 'Limited' : 'Unknown';
                        const free = st?.darshan_metrics?.free_waiting?.value ?? '--';
                        const ticket = st?.darshan_metrics?.ticket_waiting?.value ?? '--';
                        return (
                           <>
                              <div className={`w-2 h-2 rounded-full ${dot} group-hover:animate-ping`} />
                              <span className="font-black text-slate-700 group-hover:text-orange-700 transition-colors">{s.name.toUpperCase()}</span>
                              <span className="text-slate-900 font-mono bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-md text-[9px]">{liveStats?.[s.id]?.grid_health ?? '--'}%</span>
                              <span className="text-slate-400 text-[9px]">WAIT:</span>
                              <span className="text-orange-600 font-mono font-black">{`${free}H / ${ticket}H`}</span>
                              <span className="text-[9px] font-bold text-slate-500">{label}</span>
                           </>
                        );
                     })()}
                  </span>
               ))}
               <span className="text-slate-400 tracking-widest flex items-center gap-2">
                  <Terminal size={12} /> DARSHNAM AI • {new Date().toLocaleTimeString()}
               </span>
            </div>
         </div>

         {/* ═══ SACRED TOP NAVIGATION ═══ */}
         <div className="fixed top-14 left-0 right-0 sacred-header-bg z-[4900] hidden lg:block">
            <div className="h-16 flex items-center justify-center px-12">
               <div className="flex items-center gap-6">
                  <button onClick={() => togglePanel('about')} className={`text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'about' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>About</button>
                  <button onClick={() => togglePanel('dashboard')} className={`flex items-center gap-1 text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'dashboard' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>
                     Dashboard <ChevronDown size={13} className={`transition-transform ${activeNavPanel === 'dashboard' ? 'rotate-180 text-orange-500' : ''}`} />
                  </button>
                  <button onClick={onOpenGuide} className="text-[11px] font-black text-indigo-700 uppercase tracking-widest flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 shadow-sm hover:shadow-md hover:bg-indigo-100 transition-all">
                     <HelpCircle size={13} className="text-indigo-600" /> Pilgrim Guide
                  </button>
                  <button onClick={() => togglePanel('faq')} className={`text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'faq' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>FAQ</button>
                  <button onClick={() => togglePanel('wait')} className={`text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'wait' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>Wait Times</button>
                  <button onClick={() => togglePanel('wall')} className={`text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'wall' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>Devotee Wall</button>
                  <button onClick={() => togglePanel('hubs')} className={`text-[11px] font-black uppercase tracking-widest transition-colors px-3 py-1.5 rounded-lg ${activeNavPanel === 'hubs' ? 'text-orange-600 bg-orange-50' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}>Grid Hubs</button>
                  <button onClick={() => setSmartFillOpen(true)} className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-xl shadow-md hover:shadow-[0_4px_20px_rgba(255,127,0,0.4)] hover:from-amber-500 hover:to-orange-600 transition-all">
                     <Sparkles size={13} /> AI Smart Fill
                  </button>
                  <button onClick={() => setMemoryOpen(true)} className="text-[11px] font-black text-rose-700 uppercase tracking-widest flex items-center gap-2 bg-rose-50 px-4 py-2 rounded-xl border border-rose-200 shadow-sm hover:shadow-md hover:bg-rose-100 transition-all">
                     <Heart size={13} className="text-rose-500" /> Memories
                  </button>
                  <button onClick={() => setHistorianOpen(true)} className="text-[11px] font-black text-amber-700 uppercase tracking-widest flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 shadow-sm hover:shadow-md hover:bg-amber-100 transition-all">
                     <Scroll size={13} className="text-amber-500" /> Sthala Purana
                  </button>
                  <button onClick={() => togglePanel('resources')} className={`flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest hover:from-orange-600 hover:to-red-600 transition-all shadow-md hover:shadow-[0_4px_20px_rgba(239,68,68,0.3)] ${activeNavPanel === 'resources' ? 'ring-2 ring-orange-300' : ''}`}>
                     Resources <ChevronDown size={13} className={`transition-transform ${activeNavPanel === 'resources' ? 'rotate-180' : ''}`} />
                  </button>
               </div>
            </div>

            {/* ▼ ABOUT PANEL */}
            {activeNavPanel === 'about' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-8 animate-slideDown">
                  <div className="max-w-5xl mx-auto grid grid-cols-3 gap-10">
                     <div>
                        <h3 className="text-xs font-black text-yellow-600 uppercase tracking-widest mb-3">What is Darshanam AI?</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">Darshanam AI is India's first Pilgrimage Intelligence Grid — a real-time AI platform that helps devotees plan their temple visit with live wait times, crowd data, facilities, and route guidance across 12 sacred hubs nationwide.</p>
                     </div>
                     <div>
                        <h3 className="text-xs font-black text-yellow-600 uppercase tracking-widest mb-3">Built For Common Pilgrims</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">No technical knowledge needed. Just open the hub for your temple, see the wait time, and ask the AI assistant anything — "How long is the queue?" or "Where is the nearest toilet?" — in plain language.</p>
                     </div>
                     <div>
                        <h3 className="text-xs font-black text-yellow-600 uppercase tracking-widest mb-3">Key Features</h3>
                        <ul className="text-sm text-slate-600 space-y-1">
                           <li>✅ Live darshan wait times for 12 hubs</li>
                           <li>✅ AI voice assistant (Darshan Siri)</li>
                           <li>✅ Real-time map with crowd heatmaps</li>
                           <li>✅ Facility locators (toilets, lockers, medical)</li>
                           <li>✅ Offline fallback with historical data</li>
                        </ul>
                     </div>
                  </div>
               </div>
            )}

            {/* ▼ DASHBOARD PANEL */}
            {activeNavPanel === 'dashboard' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-6 animate-slideDown">
                  <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6">
                     <button onClick={() => { setActiveNavPanel(null); onOpenOverseer(); }} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 hover:border-yellow-400 hover:bg-yellow-50 transition-all text-left group">
                        <Activity size={28} className="text-yellow-600 group-hover:scale-110 transition-transform" />
                        <div>
                           <div className="text-sm font-black text-slate-900">Overseer Dashboard</div>
                           <div className="text-xs text-slate-500">Live grid across all 12 hubs</div>
                        </div>
                     </button>
                     <button onClick={() => { setActiveNavPanel(null); onOpenLogs(); }} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 transition-all text-left group">
                        <Database size={28} className="text-indigo-600 group-hover:scale-110 transition-transform" />
                        <div>
                           <div className="text-sm font-black text-slate-900">Neural Grid Logs</div>
                           <div className="text-xs text-slate-500">Event history and incidents</div>
                        </div>
                     </button>
                     <button onClick={() => { setActiveNavPanel(null); onOpenGuide(); }} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 hover:border-emerald-400 hover:bg-emerald-50 transition-all text-left group">
                        <Sparkles size={28} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                        <div>
                           <div className="text-sm font-black text-slate-900">Pilgrim Guide</div>
                           <div className="text-xs text-slate-500">Step-by-step pilgrim guide</div>
                        </div>
                     </button>
                  </div>
               </div>
            )}

            {/* ▼ FAQ PANEL */}
            {activeNavPanel === 'faq' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-8 animate-slideDown">
                  <div className="max-w-5xl mx-auto grid grid-cols-2 gap-8">
                     {[{ q: 'How accurate are the wait times?', a: 'Wait times are pulled from official temple portals every 2 minutes. When live data is unavailable, we show historical averages clearly marked as estimates.' }, { q: 'Does this work without internet?', a: 'Basic features work offline. Live wait times and the AI assistant need a connection, but maps and facility locations are cached for offline use.' }, { q: 'Is this free to use?', a: 'Yes — Darshanam AI is completely free for all pilgrims. No login or payment required.' }, { q: 'Which temples are supported?', a: 'Tirupati, Sabarimala, Vijayawada, Srisailam, Simhachalam, Annavaram, Madurai Meenakshi, Varanasi Kashi, Puri Jagannath, Kedarnath, Badrinath and Somnath.' }].map(({ q, a }, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                           <div className="text-sm font-black text-slate-900 mb-2">{q}</div>
                           <div className="text-sm text-slate-600 leading-relaxed">{a}</div>
                        </div>
                     ))}
                  </div>
               </div>
            )}

            {/* ▼ WAIT CALCULATOR PANEL */}
            {activeNavPanel === 'wait' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-8 animate-slideDown">
                  <div className="max-w-5xl mx-auto">
                     <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Current Wait Times — All 12 Hubs</h3>
                     <div className="grid grid-cols-4 gap-4">
                        {liveStats ? Object.entries(liveStats).map(([id, data]) => (
                           <button key={id} onClick={() => { setActiveNavPanel(null); onSelectSector(id); }} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-yellow-400 hover:bg-yellow-50 transition-all text-left">
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{id.replace('_', ' ')}</div>
                              <div className="text-2xl font-black text-slate-900">{data?.darshan_metrics?.free_waiting?.value ?? '--'}<span className="text-sm text-slate-400">H</span></div>
                              <div className="text-[10px] text-slate-500">{data?.darshan_metrics?.free_waiting?.label || 'Free Darshan'}</div>
                              <div className="text-[10px] text-slate-400 mt-1">Grid: {data?.grid_health ?? '--'}%</div>
                           </button>
                        )) : (
                           <div className="col-span-4 text-center py-8 text-slate-400 text-sm animate-pulse">Loading live wait data...</div>
                        )}
                     </div>
                  </div>
               </div>
            )}

            {/* ▼ DEVOTEE WALL PANEL */}
            {activeNavPanel === 'wall' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-8 animate-slideDown">
                  <div className="max-w-5xl mx-auto">
                     <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Devotee Messages — Pilgrim Community Wall</h3>
                     <div className="grid grid-cols-3 gap-4">
                        {[{ name: 'Ravi Kumar', hub: 'Tirupati', msg: 'Got darshan in 4 hours with SSD ticket! AI guide was very helpful. Jai Venkateswara! 🙏' }, { name: 'Priya Nair', hub: 'Sabarimala', msg: 'Virtual queue timing was accurate. Reached Sannidhanam exactly on time. Swamiye Saranam! 🪔' }, { name: 'Anand Sharma', hub: 'Varanasi', msg: 'AI told me the best time to visit Kashi Vishwanath — no rush at 5 AM. Har Har Mahadev! 🔱' }, { name: 'Lakshmi Devi', hub: 'Madurai', msg: 'Found the nearest restroom in seconds via map. Temple very clean. Om Shakti! 🌸' }, { name: 'Suresh Reddy', hub: 'Srisailam', msg: 'Wait time estimate was spot on. Forest road status alert saved us time. Om Namah Shivaya!' }, { name: 'Meera Iyer', hub: 'Kedarnath', msg: 'Trek status and weather alert was very useful. Safe journey thanks to AI! Om Namo Shivaya! ⛰️' }].map((d, i) => (
                           <div key={i} className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-white border border-indigo-100">
                              <div className="flex items-center gap-3 mb-3">
                                 <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-black">{d.name[0]}</div>
                                 <div>
                                    <div className="text-sm font-black text-slate-900">{d.name}</div>
                                    <div className="text-[10px] text-indigo-500 font-bold uppercase">{d.hub}</div>
                                 </div>
                              </div>
                              <p className="text-sm text-slate-600 leading-relaxed italic">"{d.msg}"</p>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            )}

            {/* ▼ GRID HUBS PANEL */}
            {activeNavPanel === 'hubs' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-6 animate-slideDown">
                  <div className="max-w-5xl mx-auto">
                     <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Select a Hub to Open Dashboard</h3>
                     <div className="grid grid-cols-6 gap-3">
                        {[{ id: 'tirupati', name: 'Tirupati', deity: 'Venkateswara' }, { id: 'sabarimala', name: 'Sabarimala', deity: 'Ayyappa' }, { id: 'vijayawada', name: 'Vijayawada', deity: 'Kanaka Durga' }, { id: 'srisailam', name: 'Srisailam', deity: 'Mallikarjuna' }, { id: 'simhachalam', name: 'Simhachalam', deity: 'Narasimha' }, { id: 'annavaram', name: 'Annavaram', deity: 'Satyanarayana' }, { id: 'madurai_meenakshi', name: 'Madurai', deity: 'Meenakshi' }, { id: 'varanasi_kashi', name: 'Varanasi', deity: 'Kashi Vishwanath' }, { id: 'puri_jagannath', name: 'Puri', deity: 'Jagannath' }, { id: 'kedarnath', name: 'Kedarnath', deity: 'Shiva' }, { id: 'badrinath', name: 'Badrinath', deity: 'Vishnu' }, { id: 'somnath', name: 'Somnath', deity: 'Jyotirlinga' }].map(h => (
                           <button key={h.id} onClick={() => { setActiveNavPanel(null); onSelectSector(h.id); }} className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-yellow-400 hover:bg-yellow-50 transition-all text-left">
                              <div className="text-xs font-black text-slate-900">{h.name}</div>
                              <div className="text-[10px] text-slate-400">{h.deity}</div>
                              {liveStats?.[h.id] && <div className="text-[10px] text-emerald-600 font-bold mt-1">{liveStats[h.id]?.darshan_metrics?.free_waiting?.value ?? '--'}H wait</div>}
                           </button>
                        ))}
                     </div>
                  </div>
               </div>
            )}

            {/* ▼ RESOURCES PANEL */}
            {activeNavPanel === 'resources' && (
               <div className="border-t border-slate-100 bg-white/95 px-16 py-8 animate-slideDown">
                  <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6">
                     {[{ icon: '📖', title: 'Official TTD Portal', desc: 'Book tickets and accommodation for Tirupati darshan', url: 'https://tirupatibalaji.ap.gov.in' }, { icon: '🕍', title: 'Sabarimala Online', desc: 'Virtual queue booking and season schedule', url: 'https://sabarimalaonline.org' }, { icon: '📍', title: 'Kedarnath GMVN', desc: 'Trekking permits and accommodation booking', url: 'https://badrinath-kedarnath.gov.in' }, { icon: '🛕', title: 'Kashi Vishwanath', desc: 'Darshan booking for Kashi Vishwanath Corridor', url: 'https://shrikashivishwanath.org' }, { icon: '🌊', title: 'Jagannath Temple', desc: 'Puri Jagannath darshan and Ratha Yatra info', url: 'https://shreejagannatha.otdc.in' }, { icon: '⚡', title: 'Somnath Trust', desc: 'Darshan timings and VIP booking portal', url: 'https://somnath.org' }].map((r, i) => (
                        <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 hover:border-orange-400 hover:bg-orange-50 transition-all group">
                           <span className="text-2xl">{r.icon}</span>
                           <div>
                              <div className="text-sm font-black text-slate-900 group-hover:text-orange-700 transition-colors">{r.title}</div>
                              <div className="text-xs text-slate-500 mt-1">{r.desc}</div>
                              <div className="text-[10px] text-orange-500 font-bold mt-2 uppercase tracking-wider">Open Portal →</div>
                           </div>
                        </a>
                     ))}
                  </div>
               </div>
            )}
         </div>

         {/* 🌌 SACRED BACKGROUND LAYERS */}
         <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 living-grid-light opacity-[0.4]"></div>

            {/* FLOATING MANDALAS OF INTELLIGENCE */}
            <div className="absolute top-[5%] left-[-10%] opacity-20 animate-spin-slow">
               <div className="w-[800px] h-[800px] border border-yellow-500/20 rounded-full flex items-center justify-center">
                  <div className="w-[600px] h-[600px] border border-emerald-500/10 rounded-full rotate-45" />
                  <div className="w-[400px] h-[400px] border border-white/5 rounded-full -rotate-12" />
               </div>
            </div>

            <div className="absolute bottom-[-10%] right-[-10%] opacity-15 animate-spin-slow-reverse">
               <div className="w-[1000px] h-[1000px] border border-emerald-500/20 rounded-full flex items-center justify-center">
                  <div className="w-[700px] h-[700px] border border-yellow-500/10 rounded-full rotate-90" />
               </div>
            </div>

            {/* PULSING NEURAL AURA */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-radial-gradient from-yellow-500/[0.03] via-transparent to-transparent animate-pulse-sacred" />
         </div>

         {/* 🏛️ HERO SECTION */}
         <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center mb-24 relative z-10 mt-12 p-16 sacred-glass-light rounded-[4rem] border-none shadow-none bg-transparent pointer-events-auto"
         >
            <div className="absolute inset-0 z-0 opacity-[0.08] pointer-events-none rounded-[4rem]" style={{ backgroundImage: 'url(/darshan_light_bg.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
            <div className="relative inline-block mb-8 z-10 pointer-events-auto">
               {/* LOGO BACKDROP */}
               <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                  className="absolute -inset-32 flex items-center justify-center opacity-[0.08]"
               >
                  <Globe size={400} strokeWidth={0.3} className="text-yellow-500" />
               </motion.div>

               <div className="relative z-10">
                  <motion.div
                     initial={{ scale: 0.8, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     transition={{ delay: 0.2, duration: 1 }}
                     className="flex items-center justify-center gap-4 mb-6"
                  >
                     <div className="h-px w-28 bg-gradient-to-r from-transparent to-orange-400/60" />
                     <div className="px-4 py-1.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200 rounded-full flex items-center gap-2 shadow-sm">
                        <Sparkles className="text-orange-500" size={14} />
                        <span className="text-[10px] font-black text-orange-700 uppercase tracking-[0.3em]">India's Pilgrimage Intelligence Grid</span>
                     </div>
                     <div className="h-px w-28 bg-gradient-to-l from-transparent to-orange-400/60" />
                  </motion.div>

                  <h1 className="text-9xl font-black tracking-tighter text-slate-900 uppercase leading-none flex items-center gap-8 font-outfit">
                     <span className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)]">Darshanam</span>
                     <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 bg-clip-text text-transparent italic tracking-[0.08em]">AI</span>
                  </h1>

                  {/* 🇮🇳 ALL INDIA TEMPLE BRANDING */}
                  <motion.div
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     transition={{ delay: 0.4, duration: 0.6 }}
                     className="mt-6 inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-saffron/5 to-orange-100/20 border border-saffron/30 rounded-[1.5rem] shadow-[0_4px_16px_rgba(255,127,0,0.08)]"
                  >
                     <span className="text-2xl">🏛️</span>
                     <div className="text-left">
                        <div className="text-[10px] font-black text-saffron-dark uppercase tracking-[0.25em]">National Network</div>
                        <div className="text-sm font-black text-orange-700 tracking-tighter">All India Temple Coverage</div>
                     </div>
                     <div className="h-8 w-px bg-gradient-to-b from-transparent via-orange-400 to-transparent mx-2" />
                     <div className="flex items-center gap-1">
                        <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">12 Sacred Hubs</div>
                        <div className="text-lg font-black bg-gradient-to-r from-saffron to-amber-500 bg-clip-text text-transparent">★</div>
                     </div>
                  </motion.div>
                  <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-orange-400/50 to-transparent mt-6" />
                  <p className="text-center text-sm font-semibold text-slate-500 mt-4 tracking-wide">
                     Live wait times · AI planning · 12 sacred hubs across India
                  </p>
               </div>
            </div>

            {/* 🔍 SEARCH & VOICE INTELLIGENCE */}
            <div className="flex items-center gap-4 mt-10 bg-white/80 backdrop-blur-2xl p-3 rounded-[2.5rem] border border-orange-100 shadow-[0_8px_40px_rgba(255,127,0,0.12)] w-full max-w-3xl mx-auto group focus-within:border-orange-300 focus-within:shadow-[0_12px_50px_rgba(255,127,0,0.18)] transition-all">
               <div className="w-12 h-12 rounded-[1.5rem] bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-100 flex items-center justify-center text-orange-500 shadow-sm">
                  <Search size={20} />
               </div>
               <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === 'Enter') {
                        setGlobalBookingSector(searchQuery);
                        setHistorianOpen(true);
                     }
                  }}
                  placeholder="Search any Indian temple — Kedarnath, Puri, Madurai..."
                  className="flex-1 bg-transparent border-none outline-none text-lg font-bold text-slate-800 placeholder:text-slate-300 font-outfit"
               />
               <button
                  onClick={() => {
                     // Trigger global voice command event
                     window.dispatchEvent(new CustomEvent('darshan:trigger-voice'));
                  }}
                  className="w-12 h-12 rounded-[1.5rem] bg-gradient-to-br from-orange-500 to-red-500 text-white flex items-center justify-center shadow-[0_4px_16px_rgba(255,127,0,0.35)] hover:shadow-[0_6px_24px_rgba(255,127,0,0.50)] active:scale-90 transition-all group/voice relative"
                  title="Activate Darshan Siri"
               >
                  <div className="absolute inset-0 bg-white/20 rounded-[1.5rem] animate-ping opacity-0 group-hover/voice:opacity-100" />
                  <Mic size={20} className="group-hover:scale-110 transition-transform" />
               </button>
            </div>

            {/* HUD ACTIONS */}
            <div className="flex justify-center gap-6 mt-12">
               <motion.button
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onOpenOverseer}
                  className="px-12 py-5 rounded-[1.75rem] bg-gradient-to-r from-amber-400 to-orange-500 text-white flex items-center gap-4 group relative overflow-hidden shadow-[0_4px_24px_rgba(255,127,0,0.30)] hover:shadow-[0_8px_40px_rgba(255,127,0,0.45)] transition-all"
               >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <Activity size={20} className="group-hover:rotate-12 transition-transform" />
                  <span className="text-[11px] font-black uppercase tracking-[0.4em]">Mission Control</span>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSmartFillOpen(true)}
                  className="px-12 py-5 rounded-[1.75rem] bg-white border-2 border-orange-200 text-orange-700 transition-all flex items-center gap-4 group hover:border-orange-400 hover:bg-orange-50 shadow-lg hover:shadow-[0_6px_30px_rgba(255,127,0,0.15)]"
               >
                  <Sparkles size={20} className="text-orange-500 group-hover:animate-pulse" />
                  <span className="text-[11px] font-black uppercase tracking-[0.4em]">AI Smart Fill</span>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onOpenGeoVision && onOpenGeoVision()}
                  className="px-12 py-5 rounded-[1.75rem] bg-gradient-to-r from-indigo-500 to-cyan-500 text-white flex items-center gap-4 group relative overflow-hidden shadow-[0_4px_24px_rgba(59,130,246,0.30)] hover:shadow-[0_8px_40px_rgba(59,130,246,0.45)] transition-all"
               >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <Camera size={20} className="group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-black uppercase tracking-[0.4em]">Open GeoVision</span>
               </motion.button>
            </div>

            {/* 🚀 MISSION SNAPSHOT + QUICK ACTIONS */}
            <div className="mt-10 w-full max-w-6xl mx-auto">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  <div className="bg-white/85 border border-orange-100 rounded-2xl p-4 text-center shadow-sm">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Active Hubs</div>
                     <div className="text-2xl font-black text-slate-900 mt-1">{totalHubs}</div>
                  </div>
                  <div className="bg-white/85 border border-orange-100 rounded-2xl p-4 text-center shadow-sm">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Avg Wait</div>
                     <div className="text-2xl font-black text-orange-600 mt-1">{avgWait}<span className="text-sm text-slate-400">H</span></div>
                  </div>
                  <div className="bg-white/85 border border-orange-100 rounded-2xl p-4 text-center shadow-sm">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Busiest Hub</div>
                     <div className="text-lg font-black text-slate-900 mt-1 truncate">{busiestHub}</div>
                  </div>
                  <div className="bg-white/85 border border-orange-100 rounded-2xl p-4 text-center shadow-sm">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Grid Healthy</div>
                     <div className="text-2xl font-black text-emerald-600 mt-1">{healthyGridCount}/{totalHubs}</div>
                  </div>
               </div>

               <div className="bg-white/80 border border-orange-100 rounded-2xl p-4 shadow-sm">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Quick Launch</div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                     <button onClick={onOpenOverseer} className="text-left rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 hover:bg-amber-100 transition-colors">
                        <div className="text-xs font-black text-amber-700 uppercase">Mission Control</div>
                        <div className="text-[11px] text-slate-600 mt-1">Open live grid dashboard</div>
                     </button>
                     <button onClick={() => setSmartFillOpen(true)} className="text-left rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 hover:bg-orange-100 transition-colors">
                        <div className="text-xs font-black text-orange-700 uppercase">AI Smart Fill</div>
                        <div className="text-[11px] text-slate-600 mt-1">Plan your trip instantly</div>
                     </button>
                     <button onClick={() => setHistorianOpen(true)} className="text-left rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 hover:bg-yellow-100 transition-colors">
                        <div className="text-xs font-black text-yellow-700 uppercase">Sthala Purana</div>
                        <div className="text-[11px] text-slate-600 mt-1">Explore temple history</div>
                     </button>
                     <button onClick={() => setBhogAdvisorOpen(true)} className="text-left rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 hover:bg-emerald-100 transition-colors">
                        <div className="text-xs font-black text-emerald-700 uppercase">Prasadam Guide</div>
                        <div className="text-[11px] text-slate-600 mt-1">Find sacred offerings</div>
                     </button>
                     <button onClick={() => setChatBotOpen(true)} className="text-left rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 hover:bg-indigo-100 transition-colors">
                        <div className="text-xs font-black text-indigo-700 uppercase">AI Chatbot</div>
                        <div className="text-[11px] text-slate-600 mt-1">Ask anything about darshan</div>
                     </button>
                  </div>
               </div>

               <div className="bg-white/80 border border-orange-100 rounded-2xl p-4 shadow-sm mt-4">
                  <div className="flex items-center justify-between mb-3">
                     <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quick Launch: All Hubs Live Darshan Status</div>
                     <button
                        onClick={onOpenOverseer}
                        className="text-[10px] font-black uppercase tracking-wider text-orange-700 bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors"
                     >
                        Open Mission Control
                     </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                     {allHubLiveStatus.map((hub) => (
                        <button
                           key={hub.id}
                           onClick={() => handleHubSelect(hub.id)}
                           className="text-left rounded-xl border border-slate-200 bg-white px-3 py-3 hover:border-orange-300 hover:bg-orange-50/40 transition-colors"
                        >
                           <div className="flex items-center justify-between">
                              <div className="text-xs font-black text-slate-800 truncate">{hub.name}</div>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${hub.liveBadge.cls}`}>{hub.liveBadge.label}</span>
                           </div>
                           <div className="mt-2 grid grid-cols-3 gap-2">
                              <div>
                                 <div className="text-[9px] text-slate-400 uppercase tracking-wider">Wait</div>
                                 <div className="text-xs font-black text-slate-800">{Number.isFinite(hub.freeWait) ? `${hub.freeWait}H` : '--'}</div>
                              </div>
                              <div>
                                 <div className="text-[9px] text-slate-400 uppercase tracking-wider">Q-Line</div>
                                 <div className="text-xs font-black text-slate-700">{hub.queueLine}</div>
                              </div>
                              <div>
                                 <div className="text-[9px] text-slate-400 uppercase tracking-wider">Ticket</div>
                                 <div className="text-xs font-black text-amber-700">{Number.isFinite(hub.ticketWait) ? `${hub.ticketWait}H` : '--'}</div>
                              </div>
                           </div>
                        </button>
                     ))}
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-white/85 border border-yellow-100 rounded-2xl p-4 shadow-sm">
                     <div className="flex items-center justify-between mb-3">
                        <div className="text-[10px] font-black text-yellow-700 uppercase tracking-widest">Today's Auspicious Windows</div>
                        <Sun size={14} className="text-yellow-500" />
                     </div>
                     <div className="space-y-2">
                        {upcomingWindows.length > 0 ? upcomingWindows.map((w) => (
                           <div key={w.key} className={`rounded-xl border px-3 py-2 ${activeWindow?.key === w.key ? 'border-yellow-300 bg-yellow-50' : 'border-slate-100 bg-white'}`}>
                              <div className="text-xs font-black text-slate-800">{w.title}</div>
                              <div className="text-[11px] text-slate-500">{w.range}</div>
                           </div>
                        )) : (
                           <div className="text-[11px] text-slate-500">Next set opens tomorrow morning.</div>
                        )}
                     </div>
                  </div>

                  <div className="bg-white/85 border border-emerald-100 rounded-2xl p-4 shadow-sm">
                     <div className="flex items-center justify-between mb-3">
                        <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Top 3 Fastest Hubs</div>
                        <Clock size={14} className="text-emerald-500" />
                     </div>
                     <div className="space-y-2">
                        {fastestHubs.length > 0 ? fastestHubs.map((hub, idx) => (
                           <button key={hub.id} onClick={() => handleHubSelect(hub.id)} className="w-full text-left rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 hover:bg-emerald-100 transition-colors">
                              <div className="flex items-center justify-between">
                                 <div className="text-xs font-black text-slate-800">#{idx + 1} {hub.name}</div>
                                 <div className="text-xs font-black text-emerald-700">{hub.wait}H</div>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">Crowd: {hub.crowd}</div>
                           </button>
                        )) : (
                           <div className="text-[11px] text-slate-500">Live wait data syncing...</div>
                        )}
                     </div>
                  </div>

                  <div className="bg-white/85 border border-rose-100 rounded-2xl p-4 shadow-sm">
                     <div className="flex items-center justify-between mb-3">
                        <div className="text-[10px] font-black text-rose-700 uppercase tracking-widest">Pilgrim Safety Alerts</div>
                        <ShieldAlert size={14} className="text-rose-500" />
                     </div>
                     <div className="space-y-2">
                        {safetyAlerts.slice(0, 3).map((alert, idx) => (
                           <button
                              key={`${alert.title}-${idx}`}
                              onClick={() => setSelectedSafetyAlertKey(prev => prev === alert.key ? null : alert.key)}
                              className={`w-full text-left rounded-xl border px-3 py-2 transition-colors ${alert.tone === 'amber' ? 'border-amber-200 bg-amber-50 hover:bg-amber-100/60' : alert.tone === 'rose' ? 'border-rose-200 bg-rose-50 hover:bg-rose-100/60' : alert.tone === 'sky' ? 'border-sky-200 bg-sky-50 hover:bg-sky-100/60' : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100/60'}`}
                           >
                              <div className="flex items-center justify-between gap-2">
                                 <div className="text-xs font-black text-slate-800">{alert.title}</div>
                                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">View report</span>
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">{alert.text}</div>
                           </button>
                        ))}
                        {selectedSafetyAlert && (
                           <div className="rounded-xl border border-slate-200 bg-white p-3 mt-2">
                              <div className="flex items-center justify-between">
                                 <div className="text-xs font-black text-slate-900">Detailed Report: {selectedSafetyAlert.title}</div>
                                 <span className="text-[10px] font-black text-slate-500 uppercase">Severity: {selectedSafetyAlert.severity}</span>
                              </div>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider mt-2">Affected Hubs</div>
                              <div className="text-[11px] text-slate-700 mt-1">
                                 {selectedSafetyAlert.hubs && selectedSafetyAlert.hubs.length > 0 ? selectedSafetyAlert.hubs.join(', ') : 'None'}
                              </div>
                              <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider mt-3">Recommended Actions</div>
                              <ul className="mt-1 space-y-1">
                                 {selectedSafetyAlert.recommendations?.map((item, i) => (
                                    <li key={i} className="text-[11px] text-slate-700">• {item}</li>
                                 ))}
                              </ul>
                           </div>
                        )}
                     </div>
                  </div>
               </div>

               {routePreviewTopSteps.length > 0 && (
                  <div className="mt-5 p-4 rounded-2xl border border-indigo-100 bg-indigo-50/60">
                     <div className="flex items-center gap-2 mb-3">
                        <Navigation size={14} className="text-indigo-700" />
                        <h4 className="text-xs font-black uppercase tracking-widest text-indigo-700">Next 3 Steps</h4>
                     </div>
                     <div className="space-y-2">
                        {routePreviewTopSteps.map((step, idx) => (
                           <div key={step.id} className="flex items-start gap-3 bg-white border border-indigo-100 rounded-xl px-3 py-2">
                              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center mt-0.5 shrink-0">
                                 {idx + 1}
                              </div>
                              <div className="min-w-0 flex-1">
                                 <div className="text-xs font-bold text-slate-800 leading-relaxed">{step.text}</div>
                                 {step.distance && (
                                    <div className="text-[10px] font-semibold text-slate-500 mt-0.5">In {step.distance}</div>
                                 )}
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </motion.div>

         {/* ═══ AI DIVINE ORACLE GRID ═══ */}
         <div className="w-full max-w-7xl px-4 mb-12 relative z-10">
            <div className="flex items-center justify-center gap-3 mb-6">
               <div className="h-px w-16 bg-gradient-to-r from-transparent to-orange-300" />
               <span className="text-[10px] font-black text-orange-600 uppercase tracking-[0.5em]">AI Features for</span>
               <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md">{globalBookingSector || 'Tirupati'}</span>
               <div className="h-px w-16 bg-gradient-to-l from-transparent to-orange-300" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setHistorianOpen(true)}
                  className="bg-white border border-orange-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-orange-300 hover:shadow-[0_8px_30px_rgba(255,127,0,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-orange-400 group-hover:to-red-500 group-hover:text-white transition-all shadow-sm">
                     <Scroll size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-orange-500 uppercase tracking-[0.25em] mb-0.5">Ancient Wisdom</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Sthala Purana</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCrowdOracleOpen(true)}
                  className="bg-white border border-indigo-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-indigo-300 hover:shadow-[0_8px_30px_rgba(99,102,241,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-indigo-500 group-hover:to-purple-600 group-hover:text-white transition-all shadow-sm">
                     <Activity size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.25em] mb-0.5">Density Vision</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Crowd Oracle</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setBhogAdvisorOpen(true)}
                  className="bg-white border border-amber-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-amber-300 hover:shadow-[0_8px_30px_rgba(245,158,11,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-orange-500 group-hover:text-white transition-all shadow-sm">
                     <Utensils size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-amber-600 uppercase tracking-[0.25em] mb-0.5">Sacred Food</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Prasadam Guide</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setRoutePlannerOpen(true)}
                  className="bg-white border border-emerald-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-emerald-300 hover:shadow-[0_8px_30px_rgba(16,185,129,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-emerald-500 group-hover:to-teal-600 group-hover:text-white transition-all shadow-sm">
                     <Compass size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.25em] mb-0.5">Route Architect</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Mission Planner</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => { if (onOpenTrip) onOpenTrip(); }}
                  className="bg-white border border-sky-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-sky-300 hover:shadow-[0_8px_30px_rgba(14,165,233,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-sky-500 group-hover:to-blue-600 group-hover:text-white transition-all shadow-sm">
                     <Navigation size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-sky-600 uppercase tracking-[0.25em] mb-0.5">Trip Planner</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Road Trip</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setAccessibilityOpen(true)}
                  className="bg-white border border-blue-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-blue-300 hover:shadow-[0_8px_30px_rgba(59,130,246,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-blue-500 group-hover:to-indigo-600 group-hover:text-white transition-all shadow-sm">
                     <Accessibility size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-blue-600 uppercase tracking-[0.25em] mb-0.5">Darshan Sahayak</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Accessibility AI</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setDailyDharmaOpen(true)}
                  className="bg-white border border-yellow-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-yellow-300 hover:shadow-[0_8px_30px_rgba(234,179,8,0.15)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-yellow-50 text-yellow-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-yellow-400 group-hover:to-amber-500 group-hover:text-white transition-all shadow-sm">
                     <Sun size={24} className="animate-spin-slow" />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-yellow-600 uppercase tracking-[0.25em] mb-0.5">Panchangam</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Daily Dharma</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setExpensePlannerOpen(true)}
                  className="bg-white border border-emerald-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-emerald-300 hover:shadow-[0_8px_30px_rgba(16,185,129,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-emerald-400 group-hover:to-green-500 group-hover:text-white transition-all shadow-sm">
                     <Banknote size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.25em] mb-0.5">Financials</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Expense Planner</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSafetyShieldOpen(true)}
                  className="bg-white border border-rose-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-rose-300 hover:shadow-[0_8px_30px_rgba(244,63,94,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-rose-500 group-hover:to-red-600 group-hover:text-white transition-all shadow-sm">
                     <ShieldAlert size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-rose-600 uppercase tracking-[0.25em] mb-0.5">Scam Shield</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Pilgrim Safety</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setQueueNavigatorOpen(true)}
                  className="bg-white border border-sky-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-sky-300 hover:shadow-[0_8px_30px_rgba(14,165,233,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-sky-500 group-hover:to-cyan-600 group-hover:text-white transition-all shadow-sm">
                     <Navigation size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-sky-600 uppercase tracking-[0.25em] mb-0.5">Sacred Flow</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Queue Map</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCameraAssistantOpen(true)}
                  className="bg-white border border-purple-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-purple-300 hover:shadow-[0_8px_30px_rgba(168,85,247,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-purple-500 group-hover:to-violet-600 group-hover:text-white transition-all shadow-sm">
                     <Camera size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-purple-600 uppercase tracking-[0.25em] mb-0.5">Divine Frames</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Camera Assistant</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSevaAdvisorOpen(true)}
                  className="bg-white border border-amber-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-amber-300 hover:shadow-[0_8px_30px_rgba(245,158,11,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-amber-400 group-hover:to-orange-500 group-hover:text-white transition-all shadow-sm">
                     <Flower size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-amber-600 uppercase tracking-[0.25em] mb-0.5">Ritual Oracle</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">Seva Advisor</div>
                  </div>
               </motion.button>

               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setProblemSolverOpen(true)}
                  className="bg-white border border-violet-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-violet-300 hover:shadow-[0_8px_30px_rgba(139,92,246,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-violet-500 group-hover:to-purple-700 group-hover:text-white transition-all shadow-sm">
                     <Brain size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-violet-600 uppercase tracking-[0.25em] mb-0.5">Problem Solver</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">AI Help Desk</div>
                  </div>
               </motion.button>

               {/* AI Chat Bot Button */}
               <motion.button
                  whileHover={{ scale: 1.04, y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setChatBotOpen(true)}
                  className="bg-white border border-indigo-100 p-5 rounded-[2rem] flex flex-col items-center gap-3 group hover:border-indigo-300 hover:shadow-[0_8px_30px_rgba(99,102,241,0.12)] transition-all shadow-sm"
               >
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-indigo-500 group-hover:to-blue-700 group-hover:text-white transition-all shadow-sm">
                     <BarChart size={24} />
                  </div>
                  <div className="text-center">
                     <div className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.25em] mb-0.5">Analytics</div>
                     <div className="text-sm font-black text-slate-800 tracking-tight">AI Chat Bot</div>
                  </div>
               </motion.button>
            </div>
         </div>

         {/* ═══ SACRED HUB CARDS SECTION ═══ */}
         <div className="w-full max-w-7xl px-4 mb-6 relative z-10">
            <div className="flex items-center justify-center gap-4">
               <div className="flex-1 h-px bg-gradient-to-r from-transparent to-orange-200" />
               <div className="flex items-center gap-3 px-6 py-2.5 bg-white border border-orange-100 rounded-full shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_rgba(255,127,0,0.5)]" />
                  <span className="text-[11px] font-black text-slate-700 uppercase tracking-[0.3em]">12 Active Sacred Hubs</span>
               </div>
               <div className="flex-1 h-px bg-gradient-to-l from-transparent to-orange-200" />
            </div>
         </div>

         {/* 🏛️ ALL INDIA TEMPLE NETWORK SHOWCASE */}
         <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="w-full max-w-7xl px-4 mb-16 relative z-10"
         >
            <div className="bg-gradient-to-b from-white/90 to-white/70 backdrop-blur-xl border border-orange-100 rounded-[3rem] p-10 shadow-[0_8px_40px_rgba(255,127,0,0.08)]">
               <div className="flex items-center gap-4 mb-8">
                  <div className="text-4xl">🗺️</div>
                  <div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight">Sacred Temple Network Across India</h3>
                     <p className="text-sm text-orange-600 font-bold uppercase tracking-widest mt-1">From Himalayas to Coasts | North to South</p>
                  </div>
               </div>
               
               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[
                     { region: 'North', temples: ['Kedarnath', 'Badrinath', 'Varanasi'], emoji: '⛰️', color: 'from-blue-100 to-cyan-100' },
                     { region: 'South', temples: ['Tirupati', 'Sabarimala', 'Madurai'], emoji: '🌴', color: 'from-yellow-100 to-orange-100' },
                     { region: 'East', temples: ['Puri Jagannath'], emoji: '🌊', color: 'from-green-100 to-emerald-100' },
                     { region: 'West & Central', temples: ['Somnath', 'Srisailam', 'Simhachalam', 'Annavaram'], emoji: '⚡', color: 'from-purple-100 to-pink-100' }
                  ].map((zone, i) => (
                     <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.9 + i * 0.1, duration: 0.6 }}
                        className={`bg-gradient-to-br ${zone.color} border-2 border-orange-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-2 transition-all group`}
                     >
                        <div className="flex items-center gap-2 mb-3">
                           <span className="text-2xl">{zone.emoji}</span>
                           <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">{zone.region}</h4>
                        </div>
                        <div className="space-y-1.5">
                           {zone.temples.map((temple, j) => (
                              <div key={j} className="text-xs font-bold text-slate-800 flex items-center gap-2">
                                 <div className="w-1.5 h-1.5 rounded-full bg-saffron" />
                                 {temple}
                              </div>
                           ))}
                        </div>
                     </motion.div>
                  ))}
               </div>

               <div className="mt-8 p-5 bg-gradient-to-r from-saffron/10 to-amber-50 border border-saffron/30 rounded-xl">
                  <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                     <span className="font-black text-saffron">🇮🇳 All India Coverage:</span> Darshanam AI connects pilgrims across India's most sacred temples with real-time wait times, AI guidance, and spiritual intelligence. Whether you're trekking the Himalayas, visiting coastal temples, or exploring South Indian shrines, we're here to guide your sacred journey.
                  </p>
               </div>
            </div>
         </motion.div>

         {/* 🗺️ INTERACTIVE TEMPLE LOCATION MAP */}
         <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
            className="w-full max-w-7xl px-4 mb-16 relative z-10"
         >
            <div className="bg-white/90 backdrop-blur-xl border border-orange-100 rounded-[2rem] p-6 shadow-[0_8px_40px_rgba(255,127,0,0.08)] overflow-hidden">
               <div className="flex items-center gap-3 mb-6">
                  <div className="text-3xl">📍</div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">All 12 Sacred Temples on Map</h3>
               </div>

               <div className="mb-4 p-3 rounded-xl border border-indigo-100 bg-indigo-50/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-700">
                     Easy Use: Search location or tap quick chips, click map to drop pin, then open route.
                  </div>
                  <button
                     onClick={() => setShowMapGuide((v) => !v)}
                     className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-indigo-700 text-[11px] font-black uppercase tracking-wider"
                  >
                     {showMapGuide ? 'Hide Guide' : 'Show Guide'}
                  </button>
               </div>

               {showMapGuide && (
                  <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-2">
                     <div className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                        <span className="font-black text-slate-900">1.</span> Find a place by search or quick chips.
                     </div>
                     <div className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                        <span className="font-black text-slate-900">2.</span> Blue pin is destination. Drag it to refine.
                     </div>
                     <div className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                        <span className="font-black text-slate-900">3.</span> Use Car/Bike/Walk then open Google Maps.
                     </div>
                  </div>
               )}

               <div className="mb-4 rounded-2xl border border-orange-100 bg-white/70 px-3 py-3 shadow-sm">
                  <div className="mb-2 flex items-center justify-between gap-3">
                     <div>
                        <div className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-500">Quick Jump</div>
                        <div className="text-xs font-semibold text-slate-500">Open major cities fast or use your live location.</div>
                     </div>
                     <button
                        onClick={handleUseCurrentLocation}
                        disabled={mapSearchLoading}
                        className="shrink-0 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-black uppercase tracking-wider disabled:opacity-60"
                     >
                        My Location
                     </button>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 sacred-scrollbar">
                     {quickFindLocations.map((place) => (
                        <button
                           key={place.label}
                           onClick={() => {
                              setMapSearchQuery(place.label);
                              focusMapLocation({ lat: place.lat, lng: place.lng, label: place.label, zoom: place.zoom, resolveAddress: false });
                           }}
                           className="shrink-0 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-bold hover:border-orange-300 hover:bg-orange-50"
                        >
                           {place.label}
                        </button>
                     ))}
                  </div>
               </div>

               {/* MAP CONTAINER */}
               <div className="relative w-full h-[500px] rounded-xl overflow-hidden border-2 border-orange-200 bg-slate-100">
                  <div className="absolute top-3 left-3 right-3 z-[1200] flex items-start gap-2">
                     <div className="flex-1 relative">
                        <div className="flex items-center gap-2 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-xl px-3 py-2 shadow-lg">
                        <Search size={16} className="text-slate-500" />
                        <input
                           value={mapSearchQuery}
                           onChange={(e) => {
                              const nextValue = e.target.value;
                              setMapSearchQuery(nextValue);
                              if (nextValue.trim() === '') {
                                 resetMapToIndia();
                              }
                           }}
                           onKeyDown={(e) => {
                              if (e.key === 'Enter') handleMapSearch();
                           }}
                           placeholder="Search any India location (city, village, temple, landmark)"
                           className="w-full bg-transparent outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                        />
                        <button
                           onClick={handleStartAskMapsVoice}
                           className={`w-8 h-8 rounded-lg border flex items-center justify-center ${mapVoiceListening ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                           title="Ask Maps by Voice"
                        >
                           <Mic size={15} className={mapVoiceListening ? 'animate-pulse' : ''} />
                        </button>
                        </div>

                        <div className="mt-2 px-2 text-[11px] font-semibold text-slate-500">
                           Ask Maps: “navigate to [any place]”, “weather on”, “show radar”, “hospitals near me”, “satellite map”, “zoom in”.
                        </div>
                        {mapVoiceStatus && (
                           <div className="mt-1 px-2 text-[11px] font-bold text-indigo-600">{mapVoiceStatus}</div>
                        )}

                        {mapSuggestions.length > 0 && (
                           <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                              {mapSuggestions.map((item, idx) => (
                                 <button
                                    key={`${item.label}-${idx}`}
                                    onClick={() => {
                                       setMapSearchQuery(item.label);
                                       focusMapLocation({ lat: item.lat, lng: item.lng, label: item.label, zoom: 12, resolveAddress: false });
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-orange-50 border-b border-slate-100 last:border-b-0"
                                 >
                                    {item.label}
                                 </button>
                              ))}
                           </div>
                        )}
                        {mapSuggestionsLoading && mapSuggestions.length === 0 && (
                           <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl px-3 py-2 text-xs font-semibold text-slate-500">
                              Searching India locations...
                           </div>
                        )}
                     </div>
                     <div className="hidden md:flex items-center gap-2 rounded-2xl bg-white/95 border border-slate-200 p-1.5 shadow-lg">
                        <button
                           onClick={handleMapSearch}
                           disabled={mapSearchLoading}
                           className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black uppercase tracking-wider hover:brightness-110 disabled:opacity-60"
                        >
                           {mapSearchLoading ? 'Searching' : 'Search'}
                        </button>
                        <button
                           ref={askPanelButtonRef}
                           onClick={() => setShowAskMapsPanel(true)}
                           className="px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-black uppercase tracking-wider flex items-center gap-1"
                           title="Open Ask Maps"
                        >
                           <MessageCircle size={14} /> Ask Maps
                        </button>
                        <button
                           onClick={onOpenGuide}
                           className="px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-black uppercase tracking-wider flex items-center gap-1"
                           title="Open Pilgrim Guide"
                        >
                           <HelpCircle size={14} /> Pilgrim Guide
                        </button>
                        <button
                           onClick={resetMapToIndia}
                           className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider"
                        >
                           India
                        </button>
                     </div>
                     <div className="md:hidden flex items-center gap-2">
                        <button
                           onClick={handleMapSearch}
                           disabled={mapSearchLoading}
                           className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-black uppercase tracking-wider shadow-lg hover:brightness-110 disabled:opacity-60"
                        >
                           {mapSearchLoading ? 'Searching' : 'Search'}
                        </button>
                        <button
                           ref={askPanelButtonRef}
                           onClick={() => setShowAskMapsPanel(true)}
                           className="px-3 py-2 rounded-xl bg-white/95 border border-indigo-200 text-indigo-700 text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-1"
                           title="Open Ask Maps"
                        >
                           <MessageCircle size={14} /> Ask Maps
                        </button>
                        <button
                           onClick={resetMapToIndia}
                           className="px-3 py-2 rounded-xl bg-white/95 border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider shadow-lg"
                        >
                           India
                        </button>
                        <button
                           onClick={onOpenGuide}
                           className="px-3 py-2 rounded-xl bg-indigo-50/95 border border-indigo-200 text-indigo-700 text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-1"
                           title="Open Pilgrim Guide"
                        >
                           <HelpCircle size={14} /> Pilgrim Guide
                        </button>
                     </div>
                     <button
                        ref={mobileOptionsButtonRef}
                        onClick={() => setShowMobileMapOptions(v => !v)}
                        className="md:hidden px-3 py-2 rounded-xl bg-white/95 border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider shadow-lg"
                        title="Map Options"
                     >
                        Options
                     </button>

                     <div className="hidden md:flex flex-col gap-2">
                        <div className="rounded-2xl bg-white/95 border border-slate-200 px-2 py-1.5 shadow-lg">
                           <div className="mb-1 px-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Layers</div>
                           <div className="flex items-center gap-1.5">
                              <button
                                 onClick={handleUseCurrentLocation}
                                 disabled={mapSearchLoading}
                                 className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 flex items-center justify-center disabled:opacity-60"
                                 title="Use Current Location"
                              >
                                 <LocateFixed size={14} />
                              </button>
                              <button
                                 onClick={() => setShowMapWeather(v => !v)}
                                 className={`w-10 h-10 rounded-xl border flex items-center justify-center ${showMapWeather ? 'bg-sky-50 border-sky-200 text-sky-700' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Toggle Weather"
                              >
                                 <CloudSun size={14} />
                              </button>
                              <button
                                 onClick={() => setShowWeatherRadar(v => !v)}
                                 disabled={!showMapWeather}
                                 className={`w-10 h-10 rounded-xl border flex items-center justify-center disabled:opacity-50 ${showWeatherRadar && showMapWeather ? 'bg-cyan-50 border-cyan-200 text-cyan-700' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Toggle Rain Radar"
                              >
                                 <CloudRain size={14} />
                              </button>
                              <button
                                 onClick={() => setShowGoogleTraffic(v => !v)}
                                 className={`w-10 h-10 rounded-xl border flex items-center justify-center ${showGoogleTraffic ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Toggle Google Traffic"
                              >
                                 <Car size={14} />
                              </button>
                           </div>
                        </div>
                        <div className="rounded-2xl bg-white/95 border border-slate-200 px-2 py-1.5 shadow-lg">
                           <div className="mb-1 px-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Base Map</div>
                           <div className="flex items-center gap-1.5">
                              <button
                                 onClick={() => setMapBaseLayer('roads')}
                                 className={`px-3 py-2 rounded-xl border text-[11px] font-black uppercase tracking-wider ${mapBaseLayer === 'roads' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Road Map"
                              >
                                 Road
                              </button>
                              <button
                                 onClick={() => {
                                    setMapBaseLayer('satellite');
                                    setShowGoogleTraffic(true);
                                 }}
                                 className={`px-3 py-2 rounded-xl border text-[11px] font-black uppercase tracking-wider ${mapBaseLayer === 'satellite' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Satellite Map"
                              >
                                 Sat
                              </button>
                           </div>
                        </div>
                     </div>

                     {showMobileMapOptions && (
                        <div ref={mobileOptionsMenuRef} className="md:hidden absolute right-0 top-12 w-44 rounded-xl bg-white border border-slate-200 shadow-xl p-2 flex flex-col gap-2">
                           <button
                              onClick={() => {
                                 handleUseCurrentLocation();
                                 setShowMobileMapOptions(false);
                              }}
                              disabled={mapSearchLoading}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide disabled:opacity-60"
                           >
                              My Location
                           </button>
                           <button
                              onClick={() => {
                                 setShowMapWeather(v => !v);
                                 setShowMobileMapOptions(false);
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide"
                           >
                              Weather
                           </button>
                           <button
                              onClick={() => {
                                 setShowWeatherRadar(v => !v);
                                 setShowMobileMapOptions(false);
                              }}
                              disabled={!showMapWeather}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide disabled:opacity-50"
                           >
                              Radar
                           </button>
                           <button
                              onClick={() => {
                                 setShowGoogleTraffic(v => !v);
                                 setShowMobileMapOptions(false);
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide"
                           >
                              Traffic
                           </button>
                           <button
                              onClick={() => {
                                 setMapBaseLayer('roads');
                                 setShowMobileMapOptions(false);
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide"
                           >
                              Road
                           </button>
                           <button
                              onClick={() => {
                                 setMapBaseLayer('satellite');
                                 setShowGoogleTraffic(true);
                                 setShowMobileMapOptions(false);
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-black uppercase tracking-wide"
                           >
                              Satellite
                           </button>
                           <button
                              onClick={() => {
                                 onOpenGuide();
                                 setShowMobileMapOptions(false);
                              }}
                              className="px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black uppercase tracking-wide flex items-center justify-center gap-1"
                           >
                              <HelpCircle size={13} /> Pilgrim Guide
                           </button>
                        </div>
                     )}
                  </div>

                  {mapSearchError && (
                     <div className="absolute top-16 left-3 z-[1200] px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-bold shadow-md">
                        {mapSearchError}
                     </div>
                  )}

                  <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1200] mt-11 px-3 py-2 rounded-2xl bg-white/95 border border-slate-200 shadow-lg text-[11px] font-semibold text-slate-700 flex flex-wrap items-center justify-center gap-2 max-w-[min(92%,760px)]">
                     <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 font-black text-slate-800">
                        {mapBaseLayer === 'satellite' ? 'Satellite' : 'Road'}
                     </span>
                     <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-black ${showGoogleTraffic ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'}`}>
                        Traffic {showGoogleTraffic ? 'ON' : 'OFF'}
                     </span>
                     <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-black ${showMapWeather ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-500'}`}>
                        Weather {showMapWeather ? 'ON' : 'OFF'}
                     </span>
                     {mapPoiPins.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-1 font-black text-orange-800">
                           {mapPoiPins.length} POIs
                        </span>
                     )}
                     {poiCategorySummary.slice(0, 3).map((item) => (
                        <span key={item.category} className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-1 font-black text-slate-700">
                           {item.symbol} {item.count}
                        </span>
                     ))}
                     {mapRoutePreview && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-1 font-black text-indigo-800">
                           ETA {mapRoutePreview.duration}
                        </span>
                     )}
                  </div>

                  {(mapPinResolving || mapRouteLoading || mapRouteError || mapRoutePreview) && (
                     <div className="absolute top-16 left-3 z-[1200] mt-11 px-3 py-2 rounded-xl bg-white/95 border border-slate-200 shadow-lg text-xs font-semibold text-slate-700 max-w-[340px]">
                        <div className="font-black uppercase tracking-wider text-slate-800 mb-1">Live Route Preview</div>
                        {mapSearchPin && (
                           <div className="mb-1">Destination: <span className="font-black">{mapSearchPin.label}</span></div>
                        )}
                        {mapPinResolving && <div>Resolving exact address...</div>}
                        {mapRouteLoading && <div>Building route from your current location...</div>}
                        {mapRoutePreview && (
                           <div>
                              <div>Distance: <span className="font-black">{mapRoutePreview.distance} km</span></div>
                              <div>ETA: <span className="font-black">{mapRoutePreview.duration}</span></div>
                           </div>
                        )}
                        {routeSourceMeta && (
                           <div className={`mt-1 inline-flex items-center px-2 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${routeSourceMeta.cls}`}>
                              {routeSourceMeta.label}
                           </div>
                        )}
                        {mapRouteError && <div className="text-amber-700">{mapRouteError}</div>}
                        <div className="mt-2 grid grid-cols-3 gap-1">
                           <button
                              onClick={() => setMapTravelMode('driving')}
                              className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wide border ${mapTravelMode === 'driving' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}
                           >
                              Car
                           </button>
                           <button
                              onClick={() => setMapTravelMode('bicycling')}
                              className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wide border ${mapTravelMode === 'bicycling' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}
                           >
                              Bike
                           </button>
                           <button
                              onClick={() => setMapTravelMode('walking')}
                              className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wide border ${mapTravelMode === 'walking' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}`}
                           >
                              Walk
                           </button>
                        </div>
                        <button
                           onClick={handleOpenGoogleMapsNavigation}
                           className="mt-2 w-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black uppercase tracking-wider shadow-sm"
                        >
                           Open in Google Maps ({mapTravelMode === 'walking' ? 'Walk' : mapTravelMode === 'bicycling' ? 'Bike' : 'Car'})
                        </button>
                        <button
                           onClick={clearMapRoute}
                           className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-black uppercase tracking-wider shadow-sm"
                        >
                           Clear Route Line
                        </button>
                        <div className="mt-1 text-[10px] text-slate-500">Tip: click anywhere or drag the blue pin to update destination.</div>
                     </div>
                  )}

                  {showAskMapsPanel && (
                     <div ref={askPanelRef} className="absolute top-0 right-0 h-full w-full sm:w-[430px] z-[1300] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(241,245,249,0.96))] border-l border-slate-200 shadow-2xl flex flex-col backdrop-blur-2xl">
                        <div className="px-5 py-4 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl flex items-center justify-between">
                           <div>
                              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500">Voice + Search</div>
                              <h4 className="text-3xl font-black text-slate-900 tracking-tight">Ask Maps</h4>
                           </div>
                           <div className="flex items-center gap-3">
                                 <button
                                    onClick={onOpenGuide}
                                    className="px-3 py-2 rounded-full border bg-indigo-50 border-indigo-200 text-indigo-700 text-[11px] font-black uppercase tracking-wide flex items-center gap-1"
                                    title="Open Pilgrim Guide"
                                 >
                                    <HelpCircle size={13} /> Pilgrim Guide
                                 </button>
                              <button
                                 onClick={handleStartAskMapsVoice}
                                 className={`w-9 h-9 rounded-full border flex items-center justify-center ${mapVoiceListening ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-200 text-slate-700'}`}
                                 title="Speak"
                              >
                                 <Mic size={16} className={mapVoiceListening ? 'animate-pulse' : ''} />
                              </button>
                              <button
                                 onClick={() => setShowAskMapsPanel(false)}
                                 className="w-9 h-9 rounded-full border bg-white border-slate-200 text-slate-700 flex items-center justify-center"
                                 title="Close"
                              >
                                 <X size={18} />
                              </button>
                           </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-5 py-6">
                           <div className="mb-6 rounded-[2rem] border border-indigo-100 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.16),rgba(255,255,255,0.9)_55%)] px-5 py-5 shadow-sm">
                              <div className="text-4xl font-black text-indigo-600">Hi</div>
                              <div className="text-2xl text-slate-800 mt-2 leading-tight">Ask anything, about anywhere.</div>
                              <div className="mt-2 text-sm font-semibold text-slate-500">Search cities, hospitals, traffic, weather, routes, and nearby places in plain language.</div>
                              <div className="mt-4 grid grid-cols-3 gap-2">
                                 <div className="rounded-2xl bg-white/85 border border-white px-3 py-2 shadow-sm">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Coverage</div>
                                    <div className="text-sm font-black text-slate-800">India Wide</div>
                                 </div>
                                 <div className="rounded-2xl bg-white/85 border border-white px-3 py-2 shadow-sm">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Layers</div>
                                    <div className="text-sm font-black text-slate-800">Traffic + Weather</div>
                                 </div>
                                 <div className="rounded-2xl bg-white/85 border border-white px-3 py-2 shadow-sm">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Results</div>
                                    <div className="text-sm font-black text-slate-800">{mapPoiPins.length || 0} Live POIs</div>
                                 </div>
                              </div>
                           </div>

                           <div className="mb-4 flex flex-wrap gap-2">
                              {['Navigate', 'Traffic', 'Weather', 'Nearby POIs', 'Satellite'].map((item) => (
                                 <div key={item} className="rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-slate-600 shadow-sm">
                                    {item}
                                 </div>
                              ))}
                           </div>

                           <div className="grid grid-cols-2 gap-3 mb-4">
                              {[
                                 'What can Ask Maps help me with today?',
                                 "How's the traffic on my commute?",
                                 'Fun things to do this weekend',
                                 'Best dosa within a 15 min drive',
                                 'Plan a tour of historic places nearby'
                              ].map((prompt, idx) => (
                                 <button
                                    key={`${prompt}-${idx}`}
                                    onClick={async () => {
                                       setAskMapsInput(prompt);
                                       await handleAskMapsVoiceCommand(prompt);
                                    }}
                                    className={`text-left rounded-3xl px-4 py-3 bg-white/90 border border-slate-200 text-slate-800 text-sm font-semibold shadow-sm hover:border-indigo-200 hover:bg-indigo-50/60 transition-colors ${idx === 4 ? 'col-span-2' : ''}`}
                                 >
                                    {prompt}
                                 </button>
                              ))}
                           </div>

                           <div className="rounded-2xl border border-slate-200 bg-white/85 px-4 py-3 text-sm text-slate-600 font-semibold shadow-sm">
                              Commands: navigate to [any location], my location, traffic/weather/radar on or off, nearby places, satellite or road map, zoom, clear route.
                           </div>
                           {mapVoiceStatus && (
                              <div className="mt-3 rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700 shadow-sm">{mapVoiceStatus}</div>
                           )}

                           <div className="mt-5">
                              <div className="flex items-center justify-between mb-2">
                                 <div className="text-xs font-black uppercase tracking-wider text-slate-500">Recent Ask Maps Queries</div>
                                 {askMapsHistory.length > 0 && (
                                    <button
                                       onClick={() => setAskMapsHistory([])}
                                       className="text-[11px] font-black text-rose-600"
                                    >
                                       Clear
                                    </button>
                                 )}
                              </div>
                              {askMapsHistory.length === 0 ? (
                                 <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-xs text-slate-400 bg-white/60">No history yet. Your last 10 map commands will appear here.</div>
                              ) : (
                                 <div className="space-y-2">
                                    {askMapsHistory.map((item, idx) => (
                                       <button
                                          key={`${item}-${idx}`}
                                          onClick={async () => {
                                             setAskMapsInput(item);
                                             await handleAskMapsVoiceCommand(item);
                                          }}
                                          className="w-full text-left px-3 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm hover:bg-indigo-50"
                                       >
                                          {item}
                                       </button>
                                    ))}
                                 </div>
                              )}
                           </div>
                        </div>

                        <div className="p-4 border-t border-slate-200 bg-white/90 backdrop-blur-xl">
                           <div className="rounded-[2rem] border border-slate-300 bg-white p-3 flex items-end gap-2 shadow-sm">
                              <textarea
                                 value={askMapsInput}
                                 onChange={(e) => setAskMapsInput(e.target.value)}
                                 onKeyDown={async (e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                       e.preventDefault();
                                       await handleAskMapsSubmit();
                                    }
                                 }}
                                 placeholder="Ask a question"
                                 rows={2}
                                 className="w-full resize-none outline-none text-2xl sm:text-xl text-slate-800 placeholder:text-slate-400 bg-transparent"
                              />
                              <button
                                 onClick={handleAskMapsSubmit}
                                 className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:brightness-110 text-white flex items-center justify-center shadow-lg"
                                 title="Send"
                              >
                                 <Navigation size={18} />
                              </button>
                           </div>
                        </div>
                     </div>
                  )}

                  <MapContainer
                     center={mapTarget.center}
                     zoom={mapTarget.zoom}
                     minZoom={4}
                     maxZoom={19}
                     scrollWheelZoom={true}
                     className="h-full w-full"
                  >
                     <MapViewUpdater center={mapTarget.center} zoom={mapTarget.zoom} bounds={mapFitBounds} />
                     <MapCenterTracker onCenterChange={setMapCenter} onZoomChange={setMapZoom} />
                     <MapClickPicker onPick={handleMapPick} />
                     <MapZoomControls />

                     {mapBaseLayer === 'roads' && (
                        <TileLayer attribution='&copy; Google Maps' url={GOOGLE_ROADS} />
                     )}
                     {mapBaseLayer === 'satellite' && (
                        <TileLayer attribution='&copy; Google Maps' url={GOOGLE_SATELLITE} />
                     )}

                     {showGoogleTraffic && isGoogleTrafficZoomSupported && (
                        <TileLayer
                           attribution='&copy; Google Traffic'
                           url={GOOGLE_TRAFFIC}
                           opacity={0.75}
                           errorTileUrl={BLANK_TILE}
                           eventHandlers={{
                              tileerror: () => {
                                 setTrafficTileUnsupported(true);
                                 setShowGoogleTraffic(false);
                              }
                           }}
                        />
                     )}

                     {showMapWeather && showWeatherRadar && isRadarZoomSupported && radarTileUrl && !radarTileUnsupported && (
                        <TileLayer
                           attribution='Weather radar by RainViewer'
                           url={radarTileUrl}
                           opacity={radarOpacity}
                           errorTileUrl={BLANK_TILE}
                           eventHandlers={{
                              tileerror: () => {
                                 setRadarTileUnsupported(true);
                                 setShowWeatherRadar(false);
                              }
                           }}
                        />
                     )}

                     {mapSearchPin && (
                        <Marker
                           position={[mapSearchPin.lat, mapSearchPin.lng]}
                           draggable={true}
                           icon={draggablePinIcon}
                           eventHandlers={{
                              dragend: async (e) => {
                                 const next = e.target.getLatLng();
                                 await handleMapPick([next.lat, next.lng]);
                              }
                           }}
                        >
                           <Popup>
                              <div className="text-xs font-semibold">
                                 <div className="font-black text-slate-900 mb-1">{mapSearchPin.label}</div>
                                 <div className="text-slate-600">Drag this pin to refine location.</div>
                              </div>
                           </Popup>
                        </Marker>
                     )}

                     {mapPoiPins.map((poi, idx) => (
                        (() => {
                           const poiKey = getPoiKey(poi);
                           const isSelected = selectedMapPoiKey === poiKey;
                           return (
                        <Marker
                           key={`${poi.lat}-${poi.lng}-${idx}`}
                           position={[poi.lat, poi.lng]}
                           icon={getPoiMarkerIcon(poi.category, isSelected)}
                           zIndexOffset={isSelected ? 1000 : 0}
                           eventHandlers={{
                              click: () => setSelectedMapPoiKey(poiKey)
                           }}
                        >
                           <Tooltip permanent direction="top" offset={[0, -6]} opacity={0.95}>
                              <div className={`text-[11px] font-black max-w-[220px] truncate ${isSelected ? 'text-orange-700' : 'text-slate-900'}`}>
                                 {String(poi.label || '').split(',')[0] || 'POI'}
                              </div>
                           </Tooltip>
                           <Popup>
                              <div className="text-xs font-semibold text-slate-800 max-w-[250px]">
                                 {poi.label}
                              </div>
                           </Popup>
                        </Marker>
                           );
                        })()
                     ))}

                     {mapUserLocation && (
                        <Marker position={mapUserLocation} icon={userLocationIcon}>
                           <Popup>
                              <div className="text-xs font-semibold">Your current location</div>
                           </Popup>
                        </Marker>
                     )}

                     {mapRoutePreview && Array.isArray(mapRoutePreview.coordinates) && mapRoutePreview.coordinates.length > 1 && (
                        <>
                           <Polyline
                              positions={mapRoutePreview.coordinates}
                              pathOptions={{ color: '#ffffff', weight: 8, opacity: 0.95, lineJoin: 'round' }}
                           />
                           <Polyline
                              positions={mapRoutePreview.coordinates}
                              pathOptions={{ color: '#2563eb', weight: 5, opacity: 0.95, lineJoin: 'round' }}
                           />
                        </>
                     )}

                     {mapPoiPins.length === 0 && templeGeoPoints.map((temple) => (
                        <React.Fragment key={temple.id}>
                           <CircleMarker
                              center={[temple.lat, temple.lng]}
                              radius={13}
                              pathOptions={{ color: temple.color, weight: 2, fillColor: temple.color, fillOpacity: 0.15 }}
                              eventHandlers={{
                                 click: () => handleHubSelect(temple.id)
                              }}
                           />
                           <CircleMarker
                              center={[temple.lat, temple.lng]}
                              radius={7}
                              pathOptions={{ color: '#ffffff', weight: 2, fillColor: temple.color, fillOpacity: 0.95 }}
                              eventHandlers={{
                                 click: () => handleHubSelect(temple.id)
                              }}
                           >
                              <Tooltip
                                 permanent
                                 direction={temple.labelDirection || 'top'}
                                 offset={[0, 0]}
                                 opacity={1}
                                 className="temple-label-chip"
                              >
                                 <div className="temple-label-title">{temple.name}</div>
                                 <div className="temple-label-status">{temple.health}</div>
                              </Tooltip>
                           </CircleMarker>
                        </React.Fragment>
                     ))}
                  </MapContainer>

                  {showMapWeather && (
                     <div className="absolute top-16 right-3 z-[1200] px-3 py-2 rounded-xl bg-white/95 border border-sky-200 shadow-lg text-xs font-semibold text-slate-700">
                        <div className="flex items-center gap-2 text-sky-700 font-black uppercase tracking-wider mb-1">
                           <CloudSun size={13} /> Weather
                        </div>
                        {mapWeather ? (
                           <>
                              <div>Temp: <span className="font-black">{Math.round(mapWeather.temperature_2m)}°C</span></div>
                              <div>Wind: <span className="font-black">{Math.round(mapWeather.wind_speed_10m)} km/h</span></div>
                              <div>Radar: <span className="font-black">{showWeatherRadar ? 'ON' : 'OFF'}</span></div>
                              {showWeatherRadar && !radarTileUrl && (
                                 <div className="text-amber-600">Radar source unavailable</div>
                              )}
                              {radarTileUnsupported && (
                                 <div className="text-amber-600">Radar unavailable in this area</div>
                              )}
                              {showWeatherRadar && !isRadarZoomSupported && (
                                 <div className="text-amber-600">Radar hidden above zoom 10</div>
                              )}
                              <div className="mt-1">
                                 Opacity:
                                 <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.05"
                                    value={radarOpacity}
                                    onChange={(e) => setRadarOpacity(Number(e.target.value))}
                                    className="w-full"
                                 />
                              </div>
                           </>
                        ) : (
                           <div>Loading weather...</div>
                        )}
                     </div>
                  )}

                  {mapPoiPins.length > 0 && (
                     <div className="absolute top-16 left-3 z-[1200] px-3 py-2 rounded-xl bg-white/95 border border-orange-200 shadow-lg text-xs font-semibold text-slate-700">
                        <div className="text-orange-700 font-black uppercase tracking-wider mb-1">POI Symbols</div>
                        <div className="flex flex-wrap items-center gap-2">
                           <span className="px-1.5 py-0.5 rounded bg-red-500 text-white font-black">H+</span>
                           <span className="px-1.5 py-0.5 rounded bg-blue-500 text-white font-black">$</span>
                           <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white font-black">R</span>
                           <span className="px-1.5 py-0.5 rounded bg-violet-500 text-white font-black">T</span>
                           <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white font-black">MED</span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-600">Hospital, ATM, Restaurant, Temple, Pharmacy</div>
                     </div>
                  )}

                  {visiblePoiPreview.length > 0 && (
                     <>
                        <div className="hidden md:block absolute top-40 left-3 z-[1200] w-[280px] max-w-[calc(100%-24px)] rounded-2xl bg-white/95 border border-slate-200 shadow-xl p-3">
                           <div className="flex items-center justify-between gap-2 mb-2">
                              <div>
                                 <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Live Results</div>
                                 <div className="text-sm font-black text-slate-800">Top visible POIs</div>
                              </div>
                                 <div className="flex items-center gap-2">
                                    <button
                                       onClick={fitPoiResults}
                                       className="rounded-full border border-orange-200 bg-orange-50 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-orange-700"
                                    >
                                       Fit Results
                                    </button>
                                    <div className="text-[11px] font-black text-orange-600">{mapPoiPins.length} found</div>
                                 </div>
                           </div>
                           <div className="space-y-2">
                              {visiblePoiPreview.map((poi, idx) => (
                                 (() => {
                                    const poiKey = getPoiKey(poi);
                                    const isSelected = selectedMapPoiKey === poiKey;
                                    return (
                                 <button
                                    key={`${poi.lat}-${poi.lng}-preview-${idx}`}
                                    onClick={async () => {
                                       setSelectedMapPoiKey(poiKey);
                                       await focusMapLocation({
                                          lat: poi.lat,
                                          lng: poi.lng,
                                          label: poi.label,
                                          zoom: Math.max(mapZoom, 15),
                                          resolveAddress: false,
                                          enableAutoRoute: false,
                                       });
                                    }}
                                    className={`w-full text-left rounded-2xl border px-3 py-2 transition-colors shadow-sm ${isSelected ? 'border-orange-300 bg-orange-50' : 'border-slate-200 bg-white hover:bg-orange-50 hover:border-orange-200'}`}
                                 >
                                    <div className="flex items-center justify-between gap-2">
                                       <div className={`text-xs font-black truncate ${isSelected ? 'text-orange-700' : 'text-slate-800'}`}>
                                          {poiVisual(poi.category).symbol} {poi.shortLabel}
                                       </div>
                                       <div className="text-[10px] font-black uppercase text-slate-400">Open</div>
                                    </div>
                                    <div className="mt-1 text-[11px] font-semibold text-slate-500 truncate">
                                       {poi.category || 'poi'}
                                    </div>
                                 </button>
                                    );
                                 })()
                              ))}
                           </div>
                        </div>

                        <div className="md:hidden absolute left-3 right-3 bottom-20 z-[1200] rounded-[1.75rem] bg-white/95 border border-slate-200 shadow-xl p-3 backdrop-blur-xl">
                           <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-slate-200" />
                           <div className="flex items-center justify-between gap-2 mb-2">
                              <div>
                                 <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Live Results</div>
                                 <div className="text-sm font-black text-slate-800">Nearby POIs</div>
                              </div>
                              <div className="flex items-center gap-2">
                                 <button
                                    onClick={fitPoiResults}
                                    className="rounded-full border border-orange-200 bg-orange-50 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-orange-700"
                                 >
                                    Fit
                                 </button>
                                 <div className="text-[11px] font-black text-orange-600">{mapPoiPins.length} found</div>
                              </div>
                           </div>
                           <div className="flex gap-2 overflow-x-auto sacred-scrollbar pb-1">
                              {visiblePoiPreview.map((poi, idx) => (
                                 (() => {
                                    const poiKey = getPoiKey(poi);
                                    const isSelected = selectedMapPoiKey === poiKey;
                                    return (
                                 <button
                                    key={`${poi.lat}-${poi.lng}-mobile-preview-${idx}`}
                                    onClick={async () => {
                                       setSelectedMapPoiKey(poiKey);
                                       await focusMapLocation({
                                          lat: poi.lat,
                                          lng: poi.lng,
                                          label: poi.label,
                                          zoom: Math.max(mapZoom, 15),
                                          resolveAddress: false,
                                          enableAutoRoute: false,
                                       });
                                    }}
                                    className={`min-w-[180px] flex-1 text-left rounded-2xl border px-3 py-2 shadow-sm ${isSelected ? 'border-orange-300 bg-orange-50' : 'border-slate-200 bg-white'}`}
                                 >
                                    <div className={`text-xs font-black truncate ${isSelected ? 'text-orange-700' : 'text-slate-800'}`}>
                                       {poiVisual(poi.category).symbol} {poi.shortLabel}
                                    </div>
                                    <div className="mt-1 text-[11px] font-semibold text-slate-500 truncate">
                                       {poi.category || 'poi'}
                                    </div>
                                 </button>
                                    );
                                 })()
                              ))}
                           </div>
                        </div>
                     </>
                  )}

                  {showGoogleTraffic && (
                     <div className="absolute bottom-12 left-3 z-[1200] px-3 py-2 rounded-xl bg-white/95 border border-amber-200 shadow-lg text-xs font-semibold text-slate-700">
                        <div className="flex items-center gap-2 text-amber-700 font-black uppercase tracking-wider mb-1">
                           <Car size={13} /> Google Traffic
                        </div>
                        <div className="text-slate-600">Live traffic layer is {isGoogleTrafficZoomSupported ? 'enabled' : 'hidden below zoom 11'}.</div>
                        <div className="text-slate-500">Base: {mapBaseLayer === 'satellite' ? 'Satellite' : 'Road'}</div>
                     </div>
                  )}

                  {trafficTileUnsupported && (
                     <div className="absolute bottom-12 left-3 z-[1200] px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 shadow-lg text-xs font-semibold text-amber-700">
                        Traffic overlay unavailable at this zoom/region.
                     </div>
                  )}

                  {/* OVERLAY INSTRUCTIONS */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-4 text-white text-center pointer-events-none">
                     <p className="text-sm font-bold">{mapContextMessage}</p>
                  </div>
               </div>

               {/* LEGEND */}
               <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3">
                     <div className="w-4 h-4 rounded-full bg-saffron shadow-sm" />
                     <span className="text-sm font-bold text-slate-700">North Temples</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-4 h-4 rounded-full bg-yellow-400 shadow-sm" />
                     <span className="text-sm font-bold text-slate-700">South Temples</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-4 h-4 rounded-full bg-blue-500 shadow-sm" />
                     <span className="text-sm font-bold text-slate-700">East Temples</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-4 h-4 rounded-full bg-cyan-400 shadow-sm" />
                     <span className="text-sm font-bold text-slate-700">West Temples</span>
                  </div>
               </div>
               <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                  <div className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />Destination Pin</div>
                  <div className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />Your Location</div>
                  <div className="inline-flex items-center gap-2"><span className="w-6 h-1 rounded bg-blue-600 inline-block" />Route Line</div>
                  {mapPoiPins.length > 0 && (
                     <>
                        <div className="inline-flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-red-500 text-white font-black">H+</span>Hospital</div>
                        <div className="inline-flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-blue-500 text-white font-black">$</span>ATM</div>
                        <div className="inline-flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-amber-500 text-white font-black">R</span>Restaurant</div>
                        <div className="inline-flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-violet-500 text-white font-black">T</span>Temple</div>
                        <div className="inline-flex items-center gap-2"><span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white font-black">MED</span>Pharmacy</div>
                     </>
                  )}
               </div>
            </div>
         </motion.div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-7xl relative z-10 px-4">
            {sectors
               .filter(s =>
                  s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  s.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  s.location.toLowerCase().includes(searchQuery.toLowerCase())
               )
               .map((sector, index) => (
                  <HubCard
                     key={sector.id}
                     sector={sector}
                     stats={liveStats?.[sector.id]}
                     onSelect={handleHubSelect}
                     index={index}
                     onOpenAdvisor={openAdvisor}
                     onOpenBooking={openBooking}
                  />
               ))}
         </div>

         {/* Global Modals rendered at page root so they appear reliably */}
         {globalAdvisorOpen && (
            <DarshanAdvisor open={globalAdvisorOpen} onClose={() => setGlobalAdvisorOpen(false)} sectorId={globalAdvisorSector} />
         )}
         {globalBookingOpen && (
            <BookingHelper open={globalBookingOpen} onClose={() => setGlobalBookingOpen(false)} sectorId={globalBookingSector} />
         )}
         {smartFillOpen && (
            <AiSmartForm open={smartFillOpen} onClose={() => setSmartFillOpen(false)} sectorId={globalBookingSector || 'tirupati'} onConfirm={handleSmartFillConfirm} />
         )}
         {plannerOpen && (
            <AiPilgrimPlanner open={plannerOpen} onClose={() => setPlannerOpen(false)} planData={lastPlanData} />
         )}
         {memoryOpen && (
            <AiSacredMemories open={memoryOpen} onClose={() => setMemoryOpen(false)} hubName={globalBookingSector || 'Tirumala'} />
         )}
         {historianOpen && (
            <AiTempleHistorian open={historianOpen} onClose={() => setHistorianOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {crowdOracleOpen && (
            <AiCrowdOracle open={crowdOracleOpen} onClose={() => setCrowdOracleOpen(false)} hubName={globalBookingSector || 'Tirupati'} liveStats={liveStats?.[globalBookingSector || 'tirupati'] || {}} />
         )}
         {bhogAdvisorOpen && (
            <AiBhogAdvisor open={bhogAdvisorOpen} onClose={() => setBhogAdvisorOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {dailyDharmaOpen && (
            <AiDailyDharma open={dailyDharmaOpen} onClose={() => setDailyDharmaOpen(false)} />
         )}
         {routePlannerOpen && (
            <AiSacredRoutePlanner open={routePlannerOpen} onClose={() => setRoutePlannerOpen(false)} />
         )}
         {accessibilityOpen && (
            <AiAccessibilityAssistant open={accessibilityOpen} onClose={() => setAccessibilityOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {expensePlannerOpen && (
            <AiExpensePlanner open={expensePlannerOpen} onClose={() => setExpensePlannerOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {safetyShieldOpen && (
            <AiSafetyShield open={safetyShieldOpen} onClose={() => setSafetyShieldOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {queueNavigatorOpen && (
            <AiQueueNavigator open={queueNavigatorOpen} onClose={() => setQueueNavigatorOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {cameraAssistantOpen && (
            <AiCameraAssistant
               open={cameraAssistantOpen}
               onClose={() => setCameraAssistantOpen(false)}
               hubName={globalBookingSector || 'Tirupati'}
               onOpenPhotoStudio={() => {
                  setCameraAssistantOpen(false);
                  setMemoryOpen(true);
               }}
            />
         )}
         {sevaAdvisorOpen && (
            <AiSevaAdvisor open={sevaAdvisorOpen} onClose={() => setSevaAdvisorOpen(false)} hubName={globalBookingSector || 'Tirupati'} />
         )}
         {problemSolverOpen && (
            <PilgrimProblemSolver open={problemSolverOpen} onClose={() => setProblemSolverOpen(false)} sector={globalBookingSector || 'tirupati'} />
         )}
         {chatBotOpen && (
            <div className="fixed right-8 bottom-12 z-[20000] w-[640px] md:w-[720px] max-w-[95vw] h-[calc(100vh-100px)] animate-fade-in pointer-events-auto">
               <AiChatbot
                  sector="home"
                  onClose={() => setChatBotOpen(false)}
                  onFlyTo={onFlyTo}
               />
            </div>
         )}

         {!chatBotOpen && (
            <button
               onClick={() => setChatBotOpen(true)}
               className="fixed right-5 bottom-24 md:bottom-5 z-[15000] flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-[0_10px_30px_rgba(59,130,246,0.35)] hover:brightness-110 transition-all"
               title="Open AI Chatbot"
            >
               <MessageCircle size={18} />
               <span className="text-xs font-black uppercase tracking-wider">AI Chat</span>
            </button>
         )}

         {!chatBotOpen && (
            <div className="fixed left-3 bottom-40 md:left-6 md:bottom-8 z-[14000] pointer-events-none max-w-[220px]">
               <div className="rounded-3xl border border-orange-200/70 bg-white/85 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,127,0,0.15)] px-4 py-3">
                  <div className="w-full h-20 rounded-2xl overflow-hidden border border-orange-100 mb-3 bg-orange-50">
                     <img
                        src="/branding.png"
                        alt="Darshanam sacred branding"
                        className="w-full h-full object-cover"
                     />
                  </div>
                  <div className="text-[9px] font-black text-orange-600 uppercase tracking-[0.25em]">Sacred Grid</div>
                  <div className="text-sm font-black text-slate-900 tracking-tight mt-1">DARSHANAM AI</div>
                  <div className="text-[10px] font-bold text-slate-500 mt-1">India's live pilgrimage intelligence network</div>
                  <div className="mt-2 inline-flex items-center gap-2 px-2 py-1 rounded-full bg-orange-50 border border-orange-100">
                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                     <span className="text-[9px] font-black text-orange-700 uppercase tracking-wider">12 Hubs Live</span>
                  </div>
               </div>
            </div>
         )}

         {/* 🛕 SACRED BRANDING STRIP (fills footer empty space) */}
         <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-6xl px-4 mb-10 relative z-10"
         >
            <div className="rounded-[2rem] border border-orange-200 bg-white/70 backdrop-blur-xl px-4 md:px-6 py-4 md:py-5 shadow-[0_8px_30px_rgba(255,127,0,0.12)]">
               <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-700">Sacred Guardians Of Darshanam</span>
               </div>
               <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {[
                     { name: 'Tirupati', icon: TirupatiIcon },
                     { name: 'Vijayawada', icon: VijayawadaIcon },
                     { name: 'Srisailam', icon: SrisailamIcon },
                     { name: 'Simhachalam', icon: SimhachalamIcon },
                     { name: 'Annavaram', icon: AnnavaramIcon },
                     { name: 'Sabarimala', icon: SabarimalaIcon }
                  ].map((item) => (
                     <div key={item.name} className="rounded-2xl border border-orange-100 bg-gradient-to-b from-orange-50 to-white p-2.5 md:p-3 flex flex-col items-center justify-center shadow-sm">
                        <img src={item.icon} alt={`${item.name} deity`} className="w-10 h-10 md:w-12 md:h-12 object-contain" />
                        <span className="mt-2 text-[9px] md:text-[10px] font-black uppercase tracking-wider text-slate-700 text-center">{item.name}</span>
                     </div>
                  ))}
               </div>
            </div>
         </motion.div>

         {/* 📜 FOOTER */}
         <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="mt-22 text-center pb-20 relative z-10"
         >
            <div className="h-px w-96 mx-auto bg-gradient-to-r from-transparent via-slate-800/50 to-transparent mb-10" />
            <div className="flex flex-col items-center gap-4">
               <span className="text-[11px] font-black text-slate-800 uppercase tracking-[0.8em] block mt-2">
                  DARSHANAM AI • 2026 • MANIKIRAN
               </span>
            </div>
         </motion.div>

         <style>{`
         .bg-radial-gradient {
            background: radial-gradient(circle at center, var(--tw-gradient-from), var(--tw-gradient-to));
         }
         .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
         }
         .font-outfit { font-family: 'Outfit', sans-serif; }
         @keyframes slideDown {
            from { opacity: 0; transform: translateY(-8px); }
            to   { opacity: 1; transform: translateY(0); }
         }
         .animate-slideDown { animation: slideDown 0.2s ease-out forwards; }
      `}</style>
      </div>
   );
};

export default LandingPage;
