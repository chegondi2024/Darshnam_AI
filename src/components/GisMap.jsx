import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Circle, ZoomControl, Tooltip, Polyline, LayersControl, ScaleControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
   ShieldCheck, MapPin, Users, Zap, AlertTriangle, Landmark, Footprints, Train, Bus, Car, DoorOpen, Wallet, Ticket, Eye, Clock, ShieldAlert, CloudRain, Wind, Sun, Droplets, HeartPulse, Sparkles, Terminal, Activity, Search, Map as MapIcon, Globe, Mountain, EyeOff, Bot
} from 'lucide-react';
import { renderToString } from 'react-dom/server';
import { ghatRoadPaths } from '../data/ghatRoadPaths';
import { fetchEvacuationRoutes, fetchOptimizationPlan } from '../services/liveDataService';
import AskMapController from './AskMapController';
import HeatmapOverlay from './HeatmapOverlay';
import MapPOILayer from './MapPOILayer';

import HistoricalTimeline from './HistoricalTimeline';
import { templeHistoryData } from '../data/templeHistoryData';

// Fix for default Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
   iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
   iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
   shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

import { fetchRoadRoute, reverseGeocode } from '../services/routeService';

// Google Maps Tile Layers
const GOOGLE_ROADS = 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
const GOOGLE_SATELLITE = 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}';
const GOOGLE_TERRAIN = 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}';
const GOOGLE_TRAFFIC = 'https://mt1.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}';
const CARTO_DARK = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

const createTempleNodeIcon = (name = 'UNKNOWN', color, health) => {
   const safeName = (name || 'UNKNOWN').split(' ')[0] || 'HUB';

   // TEMPLE HUB MAPPING (V13.5)
   const hubIcons = {
      'TIRUPATI': '🕉️',
      'VIJAYAWADA': '🏛️',
      'SRISAILAM': '🔱',
      'SIMHACHALAM': '🦁',
      'ANNAVARAM': '🕍',
      'SABARIMALA': '🕯️',
      'MADURAI': '🕌',
      'VARANASI': '🌊',
      'PURI': '🚩',
      'KEDARNATH': '🏔️',
      'BADRINATH': '❄️',
      'SOMNATH': '🐚'
   };

   const hubIcon = hubIcons[safeName.toUpperCase()] || '🏛️';

   const html = renderToString(
      <div className="flex flex-col items-center">
         <div className="relative flex items-center justify-center">
            <div className={`absolute w-12 h-12 rounded-full border-2 border-white opacity-20 animate-ping`} style={{ backgroundColor: color }}></div>
            <div className={`w-8 h-8 rounded-full bg-white border-2 flex items-center justify-center shadow-xl relative z-10`} style={{ borderColor: color }}>
               <span className="text-[12px] leading-none">{hubIcon}</span>
            </div>
         </div>
         <div className="mt-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-100 flex flex-col items-center min-w-[80px] shadow-[0_10px_30px_rgba(0,0,0,0.1)]">
            <span className="text-[9px] font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">{safeName}</span>
            <span className={`text-[8px] font-black font-mono tracking-tighter`} style={{ color: color }}>{health || '88'}% OK</span>
         </div>
      </div>
   );
   return L.divIcon({
      html,
      className: 'temple-hub-marker',
      iconSize: [120, 80],
      iconAnchor: [60, 40],
   });
};

const createStatusIcon = (status, iconColor, type, badge, isHazard) => {
   const pulseSpeed = (status === 'CRITICAL' || status === 'FULL' || isHazard) ? '1s' : status === 'HEAVY' ? '2s' : '4s';
   const finalColor = isHazard ? '#ef4444' : iconColor;

   const html = renderToString(
      <div className={`relative flex items-center justify-center`}>
         {(status !== 'NORMAL' || isHazard) && (
            <div className="absolute w-16 h-16 rounded-full border-2 border-white opacity-20 animate-ping" style={{ backgroundColor: finalColor, animationDuration: pulseSpeed }}></div>
         )}
         <div className="absolute w-12 h-12 rounded-full border border-white opacity-10 animate-pulse" style={{ backgroundColor: finalColor }}></div>

         <div className={`w-9 h-9 rounded-full border-2 border-white shadow-2xl flex items-center justify-center transition-all bg-white overflow-hidden relative`}>
            {isHazard ? <ShieldAlert size={18} className="text-red-500 animate-pulse" /> :
               type === 'station' ? <Train size={18} className="text-slate-600" /> :
                  type === 'transit' ? <Bus size={18} className="text-slate-600" /> :
                     type === 'pac' || type === 'locker' ? <ShieldCheck size={18} className="text-emerald-500" /> :
                        type === 'temple' || type === 'queue' ? <Landmark size={18} className="text-indigo-600" /> :
                           type === 'waypoint' ? <Footprints size={18} className="text-indigo-500" /> :
                              type === 'toilet' ? <Droplets size={18} className="text-blue-500" /> :
                                 type === 'health' || type === 'medical' ? <HeartPulse size={18} className="text-red-500" /> :
                                    type === 'festival' ? <Sparkles size={18} className="text-indigo-600 animate-pulse" /> :
                                       type === 'vehicle' ? <Car size={16} style={{ color: finalColor }} /> :
                                          <Users size={18} style={{ color: finalColor }} />}
         </div>

         {badge && (
            <div className="absolute -bottom-2 whitespace-nowrap z-50">
               <div className={`text-[7px] font-black text-white px-1.5 py-0.5 rounded-full border border-white shadow-xl ${status === 'CRITICAL' || status === 'FULL' ? 'bg-red-500' : 'bg-slate-900'
                  }`}>
                  {badge}
               </div>
            </div>
         )}

         <div className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm transition-colors`} style={{ backgroundColor: iconColor }}></div>
      </div>
   );
   return L.divIcon({
      html,
      className: 'custom-status-marker',
      iconSize: [48, 48],
      iconAnchor: [24, 24],
   });
};

const createRouteLabelIcon = (text, iconType = 'car') => {
   const html = renderToString(
      <div className="flex items-center gap-2 bg-white/95 px-3 py-2 rounded-xl shadow-2xl border border-slate-200 animate-fade-in whitespace-nowrap">
         {iconType === 'car' ? <Car size={14} className="text-slate-600" /> : <Bus size={14} className="text-slate-600" />}
         <span className="text-[11px] font-black text-slate-900 uppercase tracking-tighter">{text}</span>
      </div>
   );
   return L.divIcon({ html, className: 'route-label', iconSize: [120, 40], iconAnchor: [60, 20] });
};

const createDestinationPinIcon = (label = 'Destination') => {
   const html = renderToString(
      <div className="flex flex-col items-center">
         <div className="relative flex items-center justify-center">
            <div className="absolute w-14 h-14 rounded-full bg-orange-500 opacity-20 animate-ping"></div>
            <div className="absolute w-10 h-10 rounded-full bg-orange-400 opacity-30 animate-pulse"></div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 border-2 border-white shadow-[0_0_20px_rgba(249,115,22,0.8)] flex items-center justify-center relative z-10">
               <span style={{ fontSize: '14px' }}>🙏</span>
            </div>
         </div>
         <div className="mt-1 bg-orange-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shadow-xl whitespace-nowrap border border-orange-300" style={{ marginTop: '4px' }}>
            {label}
         </div>
      </div>
   );
   return L.divIcon({ html, className: 'destination-pin', iconSize: [100, 60], iconAnchor: [50, 55] });
};

const createUserLocationIcon = () => {
   const html = renderToString(
      <div className="relative flex items-center justify-center">
         <div className="absolute w-12 h-12 rounded-full bg-blue-500 opacity-20 animate-ping"></div>
         <div className="w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-xl flex items-center justify-center relative z-10">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
         </div>
      </div>
   );
   return L.divIcon({ html, className: 'user-location-marker', iconSize: [48, 48], iconAnchor: [24, 24] });
};

const createOriginPinIcon = () => {
   const html = renderToString(
      <div className="flex flex-col items-center">
         <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 border-2 border-white shadow-[0_0_15px_rgba(52,211,153,0.8)] flex items-center justify-center">
            <span style={{ fontSize: '10px' }}>📍</span>
         </div>
      </div>
   );
   return L.divIcon({ html, className: 'origin-pin', iconSize: [28, 28], iconAnchor: [14, 28] });
};

const createIncidentIcon = (type) => {
   const html = renderToString(
      <div className="relative flex items-center justify-center">
         <div className="absolute w-14 h-14 rounded-full border-2 border-red-600 opacity-40 animate-ping" style={{ animationDuration: '0.6s' }}></div>
         <div className="absolute w-10 h-10 rounded-full border border-red-500 opacity-30 animate-pulse bg-red-600/20"></div>

         <div className="w-8 h-8 rounded-full border-2 border-white shadow-[0_0_30px_rgba(239,68,68,0.5)] flex items-center justify-center bg-red-600 overflow-hidden relative z-10">
            <ShieldAlert size={16} className="text-white animate-pulse" />
         </div>

         <div className="absolute -bottom-2 whitespace-nowrap z-50 scale-110">
            <div className="text-[7px] font-black text-white px-2 py-0.5 rounded-full border border-white shadow-2xl bg-gradient-to-r from-red-600 to-red-800 uppercase tracking-widest">
               {type} SOS
            </div>
         </div>
      </div>
   );
   return L.divIcon({
      html,
      className: 'custom-incident-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
   });
};

const DensityHeatmap = ({ coordinates, status }) => {
   if (!coordinates || coordinates.length < 2 || coordinates[0] === undefined || coordinates[1] === undefined) return null;
   if (!status || status === 'NORMAL' || status === 'AVAILABLE') return null;
   const color = status === 'CRITICAL' || status === 'FULL' ? '#ef4444' : status === 'HEAVY' || status === 'LIMITED' ? '#f97316' : '#eab308';
   return (
      <Circle
         center={coordinates}
         radius={180}
         pathOptions={{
            fillColor: color,
            fillOpacity: 0.25,
            color: color,
            weight: 1,
            opacity: 0.3,
            className: 'animate-pulse-slow'
         }}
      />
   );
};

const PsychologicalStressHeatmap = ({ coordinates, mood }) => {
   if (!coordinates || !mood || mood.score > 70) return null;
   const color = mood.score < 40 ? '#ef4444' : '#f97316';
   return (
      <Circle
         center={coordinates}
         radius={300}
         pathOptions={{
            fillColor: color,
            fillOpacity: 0.15,
            color: color,
            weight: 2,
            opacity: 0.4,
            dashArray: '5, 10',
            className: 'animate-pulse-slow'
         }}
      />
   );
};

const TacticalScanner = () => {
   const [scanLine, setScanLine] = useState(0);
   useEffect(() => {
      const interval = setInterval(() => {
         setScanLine(prev => (prev + 1) % 100);
      }, 100);
      return () => clearInterval(interval);
   }, []);

   return (
      <div className="absolute inset-0 z-[500] pointer-events-none overflow-hidden opacity-20">
         <div
            className="w-full h-px bg-yellow-500/50 shadow-[0_0_15px_#eab308] absolute transition-all duration-100"
            style={{ top: `${scanLine}%` }}
         />
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.1)_100%)]" />
      </div>
   );
};

const MapController = ({ center, zoom }) => {
   const map = useMap();
   useEffect(() => {
      map.flyTo(center, zoom, { duration: 1.5 });
   }, [center, zoom, map]);
   return null;
};

const MapClickHandler = ({ onMapClick }) => {
   useMapEvents({
      click: async (e) => {
         const target = e.originalEvent?.target;
         if (!target) return;

         // Prevent clicks on UI overlays/controls/markers/popups from triggering map navigation
         if (
            target.closest('button') ||
            target.closest('input') ||
            target.closest('select') ||
            target.closest('a') ||
            target.closest('.pointer-events-auto') ||
            target.closest('.leaflet-control') ||
            target.closest('.leaflet-popup') ||
            target.closest('.route-label') ||
            target.closest('.custom-status-marker') ||
            target.closest('.temple-hub-marker') ||
            target.closest('.destination-pin') ||
            target.closest('.origin-pin') ||
            target.closest('.custom-incident-marker') ||
            target.closest('.user-location-marker')
         ) {
            return;
         }

         if (e && e.latlng) {
            const coords = [e.latlng.lat, e.latlng.lng];
            onMapClick(coords);
         }
      }
   });
   return null;
};

const RouteRenderer = ({ points, info, label }) => {
   if (!points || !Array.isArray(points) || points.length < 2 || !Array.isArray(points[0])) return null;

   const startPoint = points[0];
   const endPoint = points[points.length - 1];

   // Midpoint for the distance/time label
   const midPointIndex = Math.floor(points.length / 2);
   const midPoint = points[midPointIndex];

   const destinationLabel = label || (info?.summary) || 'Designated Point';

   return (
      <React.Fragment>
         {/* Outer Glow / Shadow */}
         <Polyline
            positions={points}
            pathOptions={{ color: '#1a73e8', weight: 18, opacity: 0.15, lineJoin: 'round' }}
         />
         {/* Main Road Casing (White border like Google Maps) */}
         <Polyline
            positions={points}
            pathOptions={{ color: '#ffffff', weight: 14, opacity: 1, lineJoin: 'round' }}
         />
         {/* Active Navigation Path (Thick Blue) */}
         <Polyline
            positions={points}
            pathOptions={{ color: '#1a73e8', weight: 10, opacity: 1, lineJoin: 'round' }}
            className="animate-route-flow"
         />

         {/* Distance / Duration Label at midpoint */}
         {info && (
            <Marker position={midPoint} icon={createRouteLabelIcon(`${info.duration} (${info.distance} km)`)} />
         )}

         {/* 📍 Origin Pin */}
         <Marker position={startPoint} icon={createOriginPinIcon()} />

         {/* 🙏 Destination Pin */}
         <Marker position={endPoint} icon={createDestinationPinIcon(destinationLabel)} />
      </React.Fragment>
   );
};

const VehicleFlow = ({ path = [], color, density }) => {
   const [posIndex, setPosIndex] = useState(0);
   const safePath = (path && path.length > 0) ? path : [[0, 0]];

   useEffect(() => {
      if (!path || path.length === 0) return;
      const interval = setInterval(() => {
         setPosIndex(prev => (prev + 1) % path.length);
      }, 5000 / (density || 0.5));
      return () => clearInterval(interval);
   }, [path, density]);

   if (!path || path.length === 0 || !path[posIndex] || path[posIndex][0] === undefined || path[posIndex][1] === undefined) return null;
   return <Marker position={path[posIndex] || [0, 0]} icon={createStatusIcon('NORMAL', color, 'vehicle')} zIndexOffset={1000} />;
};

const FleetPathRenderer = ({ path, color, label, isActive }) => {
   if (!path || path.length < 2) return null;
   return (
      <React.Fragment>
         <Polyline
            positions={path}
            pathOptions={{
               color: color,
               weight: isActive ? 6 : 4,
               opacity: isActive ? 0.6 : 0.2,
               dashArray: isActive ? '10, 10' : '5, 5',
               lineJoin: 'round',
               className: isActive ? 'animate-route-flow' : ''
            }}
         >
            {label && <Tooltip direction="top" className="sacred-tooltip">{label}</Tooltip>}
         </Polyline>
      </React.Fragment>
   );
};

const TransitFleetLayer = ({ fleet, nodes, sector }) => {
   if (!fleet || !nodes) return null;

   // Define tactical routes based on sector
   const tacticalRoutes = [];
   if (sector === 'tirupati') {
      tacticalRoutes.push({ path: ghatRoadPaths.upward_path, color: '#eab308', name: 'Saptagiri Uplink' });
      tacticalRoutes.push({ path: ghatRoadPaths.downward_path, color: '#6366f1', name: 'Saptagiri Downlink' });
   } else if (sector === 'sabarimala') {
      tacticalRoutes.push({ path: ghatRoadPaths.pamba_shuttle_route, color: '#f97316', name: 'Pamba Shuttle Flow' });
   }

   return (
      <React.Fragment>
         {tacticalRoutes.map((route, i) => (
            <FleetPathRenderer key={i} path={route.path} color={route.color} label={route.name} isActive={true} />
         ))}
         {fleet.map(bus => {
            // Find start/end nodes based on type
            let startNode, endNode;
            if (bus.type.includes('BASE_TO_HILL') || bus.type.includes('DOWNHILL_TO_HILL') || bus.type.includes('CITY_TO_HILL') || bus.type.includes('NILACKAL_TO_PAMBA')) {
               startNode = nodes.find(n => n.type === 'transit' || n.type === 'waypoint' || n.type === 'station');
               endNode = nodes.find(n => n.type === 'temple');
            } else {
               startNode = nodes.find(n => n.type === 'temple');
               endNode = nodes.find(n => n.type === 'transit' || n.type === 'waypoint' || n.type === 'station');
            }

            if (!startNode || !endNode) return null;

            // Linear interpolation for simulation
            const lat = startNode.coords[0] + (endNode.coords[0] - startNode.coords[0]) * bus.progress;
            const lng = startNode.coords[1] + (endNode.coords[1] - startNode.coords[1]) * bus.progress;

            if (lat === undefined || lng === undefined) return null;

            return (
               <Marker
                  key={bus.id}
                  position={[lat, lng]}
                  icon={createStatusIcon('NORMAL', '#3b82f6', 'transit', `${Math.round(bus.progress * 100)}%`)}
                  zIndexOffset={2000}
               >
                  <Popup className="sacred-popup">
                     <div className="flex flex-col gap-1 min-w-[140px]">
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{bus.name}</span>
                        <div className="flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                           <span className="text-[8px] font-black text-slate-500 uppercase">Live Tracking Active</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1 rounded-full mt-1 overflow-hidden">
                           <div className="bg-blue-500 h-full transition-all duration-1000" style={{ width: `${bus.progress * 100}%` }} />
                        </div>
                        <span className="text-[7px] text-slate-400 font-mono mt-0.5">{bus.id} // SEC: ALPHA</span>
                     </div>
                  </Popup>
               </Marker>
            );
         })}
      </React.Fragment>
   );
};

const EvacuationOverlay = ({ sector }) => {
   const [routes, setRoutes] = useState([]);
   useEffect(() => {
      try {
         const result = fetchEvacuationRoutes(sector);
         if (result && typeof result.then === 'function') {
            result.then(res => setRoutes(res)).catch(() => setRoutes([]));
         } else {
            setRoutes(result || []);
         }
      } catch (e) { setRoutes([]); }
   }, [sector]);

   return routes.map((route, i) => (
      <Polyline
         key={i}
         positions={route.path || route.points || []}
         pathOptions={{ color: '#ef4444', weight: 6, opacity: 0.8, dashArray: '10, 10' }}
         className="animate-route-flow"
      >
         <Tooltip permanent direction="top" className="bg-red-600 border-none shadow-xl text-white font-black text-[7px] uppercase tracking-widest">
            {route.name}
         </Tooltip>
      </Polyline>
   ));
};

const OptimizationOverlay = ({ sector }) => {
   const [plans, setPlans] = useState([]);
   useEffect(() => {
      try {
         const result = fetchOptimizationPlan(sector);
         if (result && typeof result.then === 'function') {
            result.then(res => setPlans(res)).catch(() => setPlans([]));
         } else {
            setPlans(result || []);
         }
      } catch (e) { setPlans([]); }
   }, [sector]);

   return plans.map((plan, i) => (
      <React.Fragment key={i}>
         <Polyline
            positions={plan.path || plan.points || []}
            pathOptions={{ color: '#10b981', weight: 8, opacity: 0.6 }}
            className="animate-route-flow"
         >
            <Tooltip permanent direction="top" offset={[0, -10]} className="bg-emerald-500 border-none shadow-xl text-white font-black text-[7px] uppercase tracking-widest">
               {plan.name} :: {plan.mandate}
            </Tooltip>
         </Polyline>
      </React.Fragment>
   ));
};

const CoordinateDisplay = () => {
   const map = useMap();
   const [coords, setCoords] = useState(map.getCenter());

   useEffect(() => {
      const onMove = () => setCoords(map.getCenter());
      map.on('move', onMove);
      return () => map.off('move', onMove);
   }, [map]);

   return (
      <div className="absolute bottom-32 right-6 z-[20000] bg-white/90 backdrop-blur-md border border-slate-200 rounded-lg px-3 py-1.5 flex flex-col pointer-events-none shadow-xl">
         <div className="flex items-center gap-2 mb-1">
            <MapPin size={10} className="text-indigo-600" />
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">GPS Coords</span>
         </div>
         <span className="text-[10px] font-mono text-slate-900 font-bold">
            {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
         </span>
      </div>
   );
};

const SectorHUD = ({ sector, health }) => {
   return (
      <div className="absolute top-6 left-6 z-[20000] flex flex-col gap-3 pointer-events-none">
         <div className="bg-white/90 backdrop-blur-xl border border-slate-200 rounded-2xl p-4 shadow-2xl flex flex-col min-w-[200px]">
            <div className="flex items-center justify-between mb-3">
               <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                  <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">{sector?.replace('_', ' ') || 'GLOBAL'} GRID</span>
               </div>
               <span className="text-[10px] font-black text-slate-400">V12.4</span>
            </div>

            <div className="flex items-center gap-4">
               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Integrity</span>
                  <div className="flex items-center gap-2">
                     <div className="h-1 w-20 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600" style={{ width: `${health || 88}%` }} />
                     </div>
                     <span className="text-[10px] font-black text-slate-900">{health || 88}%</span>
                  </div>
               </div>

               <div className="h-8 w-px bg-slate-100" />

               <div className="flex flex-col">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Status</span>
                  <span className="text-[10px] font-black text-emerald-600 uppercase">Nominal</span>
               </div>
            </div>
         </div>

         <div className="flex gap-2">
            <div className="bg-white/80 backdrop-blur-md border border-slate-200 rounded-full px-3 py-1 flex items-center gap-2 shadow-sm">
               <Activity size={10} className="text-indigo-600" />
               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Link Active</span>
            </div>
            <div className="bg-white/80 backdrop-blur-md border border-slate-200 rounded-full px-3 py-1 flex items-center gap-2 shadow-sm">
               <Zap size={10} className="text-yellow-600" />
               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Syncing</span>
            </div>
         </div>
      </div>
   );
};

const CompassControl = ({ onLocateMe, isLocating }) => {
   const map = useMap();

   return (
      <div className="absolute top-44 left-6 z-[20000] flex flex-col items-center gap-2 pointer-events-auto">
         <button
            onClick={() => map.flyTo(map.getCenter(), map.getZoom(), { animate: true })}
            className="w-10 h-10 bg-white/90 backdrop-blur-xl border border-slate-200 rounded-full flex items-center justify-center text-slate-900 shadow-xl hover:bg-slate-50 transition-all"
            title="Recenter Map"
         >
            <div className="relative">
               <div className="w-1 h-4 bg-red-500 rounded-full mb-0.5" />
               <div className="w-1 h-4 bg-slate-300 rounded-full" />
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full border border-slate-900" />
            </div>
         </button>
         <button
            onClick={onLocateMe}
            className={`w-10 h-10 rounded-full border flex items-center justify-center shadow-xl transition-all text-sm ${
               isLocating ? 'bg-blue-500 border-blue-400 text-white animate-pulse' : 'bg-white/90 backdrop-blur-xl border-slate-200 text-blue-600 hover:bg-blue-50'
            }`}
            title="Find My Location"
         >
            📍
         </button>
         <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Nav</span>
      </div>
   );
};

const MapSearch = ({ mapQuery, setMapQuery, onLocate, onTempleRespond }) => {
   const apiBase = import.meta.env.VITE_API_URL || '';
   const [loading, setLoading] = useState(false);
   const [lang, setLang] = useState('en');
   useEffect(() => {
      try {
         const saved = localStorage.getItem('darshan_temple_lang');
         if (saved) setLang(saved);
      } catch (e) { }
   }, []);

   useEffect(() => {
      try { localStorage.setItem('darshan_temple_lang', lang); } catch (e) { }
   }, [lang]);

   const handleSearch = (e) => {
      e.preventDefault();
   };

   const handleTempleRespond = async () => {
      const q = (mapQuery || '').trim();
      if (!q) {
         window.dispatchEvent(new CustomEvent('darshan:toast', { detail: { message: 'Please type a search query first.', type: 'error' } }));
         return;
      }
      setLoading(true);
      try {
         const res = await fetch(`${apiBase}/api/knowledge/temple/respond?query=${encodeURIComponent(q)}&langs=${lang}`);
         const data = await res.json();
         if (data && data.ok && data.result) {
            const { coords, name, responses } = data.result;
            const respForLang = (responses && responses[lang]) || Object.values(responses || {})[0] || null;
            const chatbotText = (respForLang && (respForLang.chatbot || respForLang.siri)) || q;
            try { window.dispatchEvent(new CustomEvent('darshan:open-chat', { detail: { query: chatbotText, forceOpen: true } })); } catch (e) { }
            if (coords && Array.isArray(coords) && coords.length === 2) {
               try { onTempleRespond && onTempleRespond(coords, name); } catch (e) { }
            } else {
               window.dispatchEvent(new CustomEvent('darshan:toast', { detail: { message: 'Temple found but coordinates missing.', type: 'info' } }));
            }
         } else {
            window.dispatchEvent(new CustomEvent('darshan:toast', { detail: { message: 'No temple information found for that query.', type: 'info' } }));
         }
      } catch (err) {
         console.warn('Temple respond fetch failed', err);
         window.dispatchEvent(new CustomEvent('darshan:toast', { detail: { message: 'Failed to fetch temple response.', type: 'error' } }));
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="absolute top-6 right-32 z-[20000] pointer-events-auto">
         <form onSubmit={handleSearch} className="flex items-center bg-white/90 backdrop-blur-xl border border-slate-200 rounded-full px-3 py-2 shadow-2xl focus-within:border-indigo-500/50 transition-all">
            <Search size={14} className="text-slate-400 mr-2" />
            <input
               type="text"
               value={mapQuery || ''}
               onChange={(e) => setMapQuery(e.target.value)}
               placeholder="Search Grid..."
               className="bg-transparent text-[11px] font-bold text-slate-900 outline-none w-40 placeholder:text-slate-400"
            />
            <select value={lang} onChange={(e) => setLang(e.target.value)} className="ml-2 text-[11px] font-bold px-2 py-1 rounded-full border border-slate-200 bg-white">
               <option value="en">EN</option>
               <option value="hi">HI</option>
               <option value="te">TE</option>
            </select>
            <button
               type="button"
               onClick={handleTempleRespond}
               disabled={loading}
               className={`ml-2 ${loading ? 'bg-slate-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-[11px] font-black px-3 py-1 rounded-full shadow-sm`}
               title="Ask Temple Assistant"
            >
               {loading ? 'Thinking…' : 'Temple Assist'}
            </button>
         </form>
      </div>
   );
};

const VisualLayerPicker = ({ activeLayer, onSelect }) => {
   const [open, setOpen] = React.useState(false);
   const layers = [
      { id: 'roads', name: 'Map', icon: <MapIcon size={16} />, gradient: 'from-emerald-50 to-emerald-200' },
      { id: 'satellite', name: 'Satellite', icon: <Globe size={16} />, gradient: 'from-blue-400 to-indigo-600' },
      { id: 'terrain', name: 'Terrain', icon: <Mountain size={16} />, gradient: 'from-amber-200 to-orange-400' },
      { id: 'traffic', name: 'Traffic', icon: <Activity size={16} />, gradient: 'from-red-400 to-rose-600' },
      { id: 'dark', name: 'Dark', icon: <EyeOff size={16} />, gradient: 'from-slate-700 to-slate-900' }
   ];

   const active = layers.find(l => l.id === activeLayer) || layers[0];

   return (
      <div
         className="absolute bottom-6 left-6 z-[30000] flex items-end gap-3 pointer-events-auto flex-row"
         onClick={(e) => e.stopPropagation()}
      >
         {/* Main Active Hub - click to toggle */}
         <div
            onClick={() => setOpen(prev => !prev)}
            className={`w-16 h-16 rounded-2xl border-2 shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden relative cursor-pointer hover:scale-105 transition-all ${open ? 'border-yellow-500 scale-105' : 'border-white'}`}
         >
            <div className={`absolute inset-0 bg-gradient-to-br ${active.gradient} opacity-80`} />
            <div className="absolute inset-0 flex items-center justify-center text-slate-900/40">
               {React.cloneElement(active.icon, { size: 32 })}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-slate-900/80 backdrop-blur-md text-[8px] font-black text-white text-center py-1.5 uppercase tracking-widest border-t border-white/10">
               {active.name}
            </div>
         </div>

         {/* Expanded Visual Options - shown on click */}
         <div className={`flex items-center bg-white/90 backdrop-blur-2xl p-2 rounded-[24px] shadow-[0_30px_60px_rgba(0,0,0,0.1)] border border-slate-200 gap-2 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
            {layers.map(layer => (
               <div
                  key={layer.id}
                  onClick={() => { onSelect(layer.id); setOpen(false); }}
                  className={`flex flex-col items-center gap-2 p-2.5 rounded-2xl cursor-pointer transition-all hover:bg-slate-50 relative overflow-hidden group/item ${activeLayer === layer.id ? 'bg-slate-100 ring-1 ring-indigo-500/50' : ''}`}
               >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${layer.gradient} flex items-center justify-center shadow-lg transform transition-transform group-hover/item:scale-110`}>
                     <div className="text-slate-900/60 drop-shadow-sm">
                        {React.cloneElement(layer.icon, { size: 20 })}
                     </div>
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-widest transition-colors ${activeLayer === layer.id ? 'text-indigo-600' : 'text-slate-400 group-hover/item:text-slate-600'}`}>
                     {layer.name}
                  </span>
                  {activeLayer === layer.id && (
                     <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
                  )}
               </div>
            ))}
         </div>
      </div>
   );
};

const getETA = (durationStr) => {
   if (!durationStr) return 'N/A';
   let minsToAdd = 15;
   const matchMins = durationStr.match(/(\d+)\s*min/i);
   const matchHrs = durationStr.match(/(\d+\.?\d*)\s*hour/i);
   if (matchMins) {
      minsToAdd = parseInt(matchMins[1]);
   } else if (matchHrs) {
      minsToAdd = Math.round(parseFloat(matchHrs[1]) * 60);
   }
   const now = new Date();
   now.setMinutes(now.getMinutes() + minsToAdd);
   return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const GisMap = ({
   mapView: externalMapView,
   activeNodeId,
   crowdData,
   trafficData,
   lockerData,
   advisoryData,
   darshanData,
   showGhatTraffic,
   showPACMarkers,
   showCrowdMarkers,
   showGoogleTraffic,
   showEvacuationRoutes,
   showWeather: externalShowWeather,
   showTransit,
   isOptimizing,
   activeRoute,
   transitFleet,
   sector = 'tirupati',
   existingData,
   crowdMoodData,
onAskMapContext,
   onHubSelect,
   onSectorChange,
   highlightNodeId = null
}) => {
   const [mapView, setMapView] = useState(externalMapView || { center: [13.6288, 79.4192], zoom: 10 });
   const [portalContainer, setPortalContainer] = useState(null);
   const [showWeather, setShowWeather] = useState(externalShowWeather !== undefined ? externalShowWeather : true);
   const [showRoutes, setShowRoutes] = useState(true);
   const [userLocation, setUserLocation] = useState(null);
   const [userLocationName, setUserLocationName] = useState('Detecting...');
   const [nearestHub, setNearestHub] = useState(null);
   const [mapQuery, setMapQuery] = useState('');
   // ── Navigation state ──
   const [navOrigin, setNavOrigin] = useState(null);   // { name, coords }
   const [navTarget, setNavTarget] = useState(null);   // { name, coords }
   const [navMode, setNavMode] = useState('driving');   // 'driving'|'walking'|'trek'
   const [navRouteInfo, setNavRouteInfo] = useState(null);
   const [navPanelOpen, setNavPanelOpen] = useState(false);
   const [isLocating, setIsLocating] = useState(false);

   const locateMe = () => {
      if (!('geolocation' in navigator)) return;
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
         async (pos) => {
            const userPos = [pos.coords.latitude, pos.coords.longitude];
            setUserLocation(userPos);
            setMapView({ center: userPos, zoom: 15 });
            setIsLocating(false);
            const name = await reverseGeocode(userPos[0], userPos[1]);
            setUserLocationName(name);
         },
         () => setIsLocating(false),
         { enableHighAccuracy: true, timeout: 10000 }
      );
   };

   const startNavigation = async (targetCoords, targetName, mode = navMode, origin = null) => {
      // Support custom start points as well as default GPS user location
      const activeOrigin = origin || navOrigin;

      if (activeOrigin && activeOrigin.coords) {
         const route = await fetchRoadRoute([activeOrigin.coords, targetCoords], mode === 'trek' ? 'trek' : mode === 'walking' ? 'bike' : 'driving', sector);
         setRoadRoute(route);
         setNavOrigin(activeOrigin);
         setNavTarget({ name: targetName, coords: targetCoords });
         setNavRouteInfo(route);
         setNavPanelOpen(true);
         setMapView({ center: targetCoords, zoom: 14 });
      } else if (!userLocation) {
         // Try to get location first
         setIsLocating(true);
         navigator.geolocation.getCurrentPosition(
            async (pos) => {
               const userPos = [pos.coords.latitude, pos.coords.longitude];
               setUserLocation(userPos);
               setIsLocating(false);
               // Geocode user location and destination in parallel
               const [uName, route] = await Promise.all([
                  reverseGeocode(userPos[0], userPos[1]),
                  fetchRoadRoute([userPos, targetCoords], mode === 'trek' ? 'trek' : mode === 'walking' ? 'bike' : 'driving', sector)
               ]);
               setUserLocationName(uName);
               setRoadRoute(route);
               setNavOrigin(null);
               setNavTarget({ name: targetName, coords: targetCoords });
               setNavRouteInfo(route);
               setNavPanelOpen(true);
               setMapView({ center: targetCoords, zoom: 14 });
            },
            () => { setIsLocating(false); alert('Please enable GPS to use navigation.'); },
            { enableHighAccuracy: true, timeout: 10000 }
         );
      } else {
         // Geocode user location if not done yet
         if (!userLocationName || userLocationName === 'Detecting...') {
            reverseGeocode(userLocation[0], userLocation[1]).then(setUserLocationName);
         }
         const route = await fetchRoadRoute([userLocation, targetCoords], mode === 'trek' ? 'trek' : mode === 'walking' ? 'bike' : 'driving', sector);
         setRoadRoute(route);
         setNavOrigin(null);
         setNavTarget({ name: targetName, coords: targetCoords });
         setNavRouteInfo(route);
         setNavPanelOpen(true);
         setMapView({ center: targetCoords, zoom: 14 });
      }
   };

   const clearNavigation = () => {
      setRoadRoute(null);
      setNavOrigin(null);
      setNavTarget(null);
      setNavRouteInfo(null);
      setNavPanelOpen(false);
   };

   // HUB LOCATIONS REGISTRY (V18.0)
   const hubRegistry = {
      tirupati: [13.6288, 79.4192],
      vijayawada: [16.5062, 80.6480],
      srisailam: [16.0748, 78.8682],
      simhachalam: [17.7665, 83.2506],
      annavaram: [17.2800, 82.4000],
      sabarimala: [9.4412, 77.0813],
      madurai_meenakshi: [9.9195, 78.1193],
      varanasi_kashi: [25.3176, 83.0062],
      puri_jagannath: [19.8135, 85.8312],
      kedarnath: [30.7352, 79.0669],
      badrinath: [30.7433, 79.4938],
      somnath: [20.8880, 70.4012]
   };

   // GEOLOCATION ENGINE
   useEffect(() => {
      if ("geolocation" in navigator) {
         navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            const userPos = [latitude, longitude];
            setUserLocation(userPos);

            let minDistance = Infinity;
            let closestHub = null;

            Object.entries(hubRegistry).forEach(([id, coords]) => {
               const dist = L.latLng(userPos).distanceTo(L.latLng(coords));
               if (dist < minDistance) {
                  minDistance = dist;
                  closestHub = { id, distance: dist };
               }
            });

            if (closestHub) {
               setNearestHub(closestHub);
               if (closestHub.distance < 50000 && closestHub.id !== sector) {
                  console.log(`[GEO] Proximity detected to ${closestHub.id}.`);
               }
            }
         }, (err) => console.warn('[GEO] Geolocation failed:', err));
      }
   }, [sector]);

   const [nodes, setNodes] = useState([]);
   const [showHeatmapOverlay, setShowHeatmapOverlay] = useState(true);
   const [showPOIsOverlay, setShowPOIsOverlay] = useState(true);
   const [roadRoute, setRoadRoute] = useState(null);
   const [highlightCoords, setHighlightCoords] = useState(null);
   const [toast, setToast] = useState(null);
   const [activeMapLayer, setActiveMapLayer] = useState('roads');
   const markerRefs = useRef({});

   useEffect(() => {
      if (externalMapView && externalMapView.center) {
         setMapView(externalMapView);
      }
   }, [externalMapView]);

   const isValidCenter = mapView && Array.isArray(mapView.center) && mapView.center.length === 2 && !Number.isNaN(Number(mapView.center[0])) && !Number.isNaN(Number(mapView.center[1]));

   useEffect(() => {
      if (activeRoute && activeRoute.length >= 2) {
         // Auto-switch to traffic layer for better navigation context
         setActiveMapLayer('traffic');
         fetchRoadRoute([activeRoute[0], activeRoute[activeRoute.length - 1]])
            .then(res => setRoadRoute(res));
      } else {
         setRoadRoute(null);
         // Don't auto-switch back to roads, let user choose, but usually they like traffic
      }
   }, [activeRoute]);

   useEffect(() => {
      if (!roadRoute) return;
      try {
         const dur = roadRoute.duration || roadRoute.time || 'N/A';
         const dist = roadRoute.distance || roadRoute.length || 'N/A';
         setToast(`${dur} • ${dist} km`);
         const id = setTimeout(() => setToast(null), 6000);
         return () => clearTimeout(id);
      } catch (e) {
         setToast(null);
      }
   }, [roadRoute]);

   // Global toast listener for child components
   useEffect(() => {
      const handler = (e) => {
         try {
            const d = e?.detail || {};
            const msg = d.message || String(d || '');
            const type = d.type || 'info';
            setToast({ message: msg, type });
            setTimeout(() => setToast(null), 4000);
         } catch (err) { }
      };
      window.addEventListener('darshan:toast', handler);
      return () => window.removeEventListener('darshan:toast', handler);
   }, []);

   useEffect(() => {
      if (!activeNodeId) return;
      const key = String(activeNodeId).toLowerCase();
      const marker = markerRefs.current[key];
      try {
         if (marker && typeof marker.openPopup === 'function') {
            marker.openPopup();
         }
      } catch (e) { }
      try {
         const node = nodes.find(n => String(n.id).toLowerCase() === key);
         if (node && node.coords) {
            setHighlightCoords(node.coords);
            setTimeout(() => setHighlightCoords(null), 5400);
         }
      } catch (e) { }
   }, [activeNodeId]);

   useEffect(() => {
      if (sector === 'vijayawada') {
         setNodes([
            { id: 'temple', name: 'Kanaka Durga Temple', coords: [16.5153, 80.6050], type: 'temple' },
            { id: 'mukha_mandapam', name: 'Mukha Mandapam Entry', coords: [16.5150, 80.6045], type: 'queue' },
            { id: 'durga_ghat', name: 'Durga Ghat (Bathing)', coords: [16.5135, 80.6065], type: 'waypoint' },
            { id: 'prakasam_barrage', name: 'Prakasam Barrage', coords: [16.5065, 80.6045], type: 'waypoint' },
            { id: 'cloak_room', name: 'Hillbase Cloak Room (Locker)', coords: [16.5138, 80.6060], type: 'locker' },
            { id: 'toilet_hilltop', name: 'Hilltop Toilet Complex', coords: [16.5158, 80.6055], type: 'toilet' },
            { id: 'railway_station', name: 'Vijayawada Junction', coords: [16.5186, 80.6206], type: 'station' },
            { id: 'bus_stand', name: 'PNBS Bus Station', coords: [16.5100, 80.6150], type: 'transit' },
            { id: 'priority_counter', name: 'Senior Citizen Counter', coords: [16.5155, 80.6052], type: 'health' },
            { id: 'center_vijayawada', name: 'Vijayawada Central Hub', coords: [16.5193, 80.6080], type: 'pac' },

         ]);
      } else if (sector === 'simhachalam') {
         setNodes([
            { id: 'temple', name: 'Varaha Lakshmi Narasimha Temple', coords: [17.7665, 83.2505], type: 'temple' },
            { id: 'bus_stand', name: 'Simhachalam Downhill Bus Stand', coords: [17.7600, 83.2450], type: 'waypoint' },
            { id: 'cloak_room_hilltop', name: 'Hilltop Cloak Room (Locker)', coords: [17.7662, 83.2502], type: 'locker' },
            { id: 'toilet_downhill', name: 'Downhill Toilet Complex', coords: [17.7598, 83.2448], type: 'toilet' },
            { id: 'medical_sos', name: 'Devasthanam First Aid', coords: [17.7668, 83.2508], type: 'health' },
            { id: 'madhavadhara', name: 'Madhavadhara Trekk', coords: [17.7500, 83.2700], type: 'waypoint' },
            { id: 'center_simhachalam', name: 'Simhachalam Central Hub', coords: [17.7665, 83.2505], type: 'pac' }
         ]);
      } else if (sector === 'annavaram') {
         setNodes([
            { id: 'temple', name: 'Satyanarayana Swamy Temple', coords: [17.281, 82.396], type: 'temple' },
            { id: 'vratam_hall', name: 'Mass Vratam Hall', coords: [17.2815, 82.3965], type: 'queue' },
            { id: 'cloak_room_ratnagiri', name: 'Ratnagiri Cloak Room', coords: [17.2808, 82.3958], type: 'locker' },
            { id: 'toilet_hall', name: 'Vratam Hall Toilet', coords: [17.2818, 82.3968], type: 'toilet' },
            { id: 'medical_point', name: 'Ratnagiri First Aid', coords: [17.2812, 82.3962], type: 'health' },
            { id: 'pampa_reservoir', name: 'Pampa Reservoir', coords: [17.275, 82.390], type: 'waypoint' },
            { id: 'center_annavaram', name: 'Annavaram Central Hub', coords: [17.281, 82.396], type: 'pac' }
         ]);
      } else if (sector === 'srisailam') {
         setNodes([
            { id: 'temple', name: 'Mallikarjuna Temple', coords: [16.0740, 78.8680], type: 'temple' },
            { id: 'pathala_ganga', name: 'Pathala Ganga (Ropeway)', coords: [16.0820, 78.8750], type: 'waypoint' },
            { id: 'sakshi_ganapathi', name: 'Sakshi Ganapathi', coords: [16.0645, 78.8610], type: 'waypoint' },
            { id: 'cloak_room', name: 'Central Cloak Room', coords: [16.0735, 78.8675], type: 'locker' },
            { id: 'toilet_gopuram', name: 'Main Gopuram Toilet', coords: [16.0745, 78.8685], type: 'toilet' },
            { id: 'medical_point', name: 'Devasthanam Hospital', coords: [16.0750, 78.8690], type: 'health' },
            { id: 'phaladhara', name: 'Phaladhara Panchadhara', coords: [16.0620, 78.8550], type: 'waypoint' },
            { id: 'center_srisailam', name: 'Srisailam Central Hub', coords: [16.0740, 78.8680], type: 'pac' }
         ]);
      } else if (sector === 'sabarimala') {
         setNodes([
            { id: 'temple_sanctum', name: 'Ayyappa Temple (Sannidhanam)', coords: [9.4346, 77.0814], type: 'temple' },
            { id: 'pathinettampadi', name: '18 Holy Steps', coords: [9.4330, 77.0830], type: 'queue' },
            { id: 'pamba_camp', name: 'Pamba Base Camp', coords: [9.3804, 77.0022], type: 'waypoint' },
            { id: 'cloak_room_pamba', name: 'Pamba Cloak Room', coords: [9.3800, 77.0025], type: 'locker' },
            { id: 'toilet_sannidhanam', name: 'Sannidhanam Toilet', coords: [9.4340, 77.0810], type: 'toilet' },
            { id: 'medical_pamba', name: 'Pamba Medical Center', coords: [9.3810, 77.0018], type: 'health' },
            { id: 'nilackal', name: 'Nilackal Global Parking', coords: [9.3550, 77.0240], type: 'transit' },
            { id: 'center_sabarimala', name: 'Sabarimala Central Hub', coords: [9.4333, 77.0833], type: 'pac' }
         ]);
      } else if (sector === 'madurai_meenakshi') {
         setNodes([
            { id: 'temple', name: 'Meenakshi Amman Temple', coords: [9.9195, 78.1193], type: 'temple' },
            { id: 'south_gopuram', name: 'South Gopuram (Tallest)', coords: [9.9190, 78.1190], type: 'waypoint' },
            { id: 'north_gopuram', name: 'North Gopuram', coords: [9.9205, 78.1195], type: 'waypoint' },
            { id: 'east_gopuram', name: 'East Gopuram', coords: [9.9198, 78.1205], type: 'waypoint' },
            { id: 'west_gopuram', name: 'West Gopuram', coords: [9.9192, 78.1180], type: 'waypoint' },
            { id: 'thousand_pillar', name: '1000 Pillar Hall', coords: [9.9197, 78.1198], type: 'landmark' },
            { id: 'golden_lotus', name: 'Golden Lotus Tank', coords: [9.9194, 78.1196], type: 'waypoint' },
            { id: 'center_madurai', name: 'Madurai Central Hub', coords: [9.9195, 78.1193], type: 'pac' }
         ]);
      } else if (sector === 'varanasi_kashi') {
         setNodes([
            { id: 'temple', name: 'Kashi Vishwanath Temple', coords: [25.3109, 83.0107], type: 'temple' },
            { id: 'dashashwamedh', name: 'Dashashwamedh Ghat (Main)', coords: [25.3080, 83.0110], type: 'waypoint' },
            { id: 'manikarnika', name: 'Manikarnika Ghat', coords: [25.3115, 83.0130], type: 'waypoint' },
            { id: 'assigahat', name: 'Assi Ghat', coords: [25.2890, 83.0065], type: 'waypoint' },
            { id: 'corridor', name: 'Kashi Vishwanath Corridor', coords: [25.3105, 83.0115], type: 'queue' },
            { id: 'annapurna', name: 'Annapurna Temple', coords: [25.3102, 83.0102], type: 'temple' },
            { id: 'center_kashi', name: 'Varanasi Central Hub', coords: [25.3109, 83.0107], type: 'pac' }
         ]);
      } else if (sector === 'puri_jagannath') {
         setNodes([
            { id: 'temple', name: 'Jagannath Temple', coords: [19.8049, 85.8179], type: 'temple' },
            { id: 'simhadwara', name: 'Lions Gate (Simhadwara)', coords: [19.8045, 85.8185], type: 'waypoint' },
            { id: 'grand_road', name: 'Bada Danda (Grand Road)', coords: [19.8060, 85.8200], type: 'waypoint' },
            { id: 'gundicha', name: 'Gundicha Temple', coords: [19.8240, 85.8380], type: 'temple' },
            { id: 'narendra', name: 'Narendra Tank', coords: [19.8120, 85.8220], type: 'landmark' },
            { id: 'center_puri', name: 'Puri Central Hub', coords: [19.8049, 85.8179], type: 'pac' }
         ]);
      } else if (sector === 'kedarnath') {
         setNodes([
            { id: 'temple', name: 'Kedarnath Temple', coords: [30.7352, 79.0669], type: 'temple' },
            { id: 'shankaracharya', name: 'Adi Shankaracharya Samadhi', coords: [30.7355, 79.0672], type: 'landmark' },
            { id: 'helipad', name: 'Kedarnath Helipad', coords: [30.7300, 79.0620], type: 'transit' },
            { id: 'base_camp', name: 'Kedarnath Base Camp', coords: [30.7320, 79.0640], type: 'waypoint' },
            { id: 'gmvn', name: 'GMVN Guest House', coords: [30.7330, 79.0655], type: 'pac' },
            { id: 'center_kedarnath', name: 'Kedarnath Central Hub', coords: [30.7352, 79.0669], type: 'pac' }
         ]);
      } else if (sector === 'badrinath') {
         setNodes([
            { id: 'temple', name: 'Badrinath Temple', coords: [30.7433, 79.4938], type: 'temple' },
            { id: 'tapt_kund', name: 'Tapt Kund (Hot Spring)', coords: [30.7430, 79.4935], type: 'waypoint' },
            { id: 'mana_village', name: 'Mana Village (Last Village)', coords: [30.7725, 79.4947], type: 'landmark' },
            { id: 'bhim_pul', name: 'Bhim Pul', coords: [30.7750, 79.4960], type: 'landmark' },
            { id: 'vasudhara', name: 'Vasudhara Falls Path', coords: [30.7800, 79.4800], type: 'waypoint' },
            { id: 'center_badrinath', name: 'Badrinath Central Hub', coords: [30.7433, 79.4938], type: 'pac' }
         ]);
      } else if (sector === 'somnath') {
         setNodes([
            { id: 'temple', name: 'Somnath Jyotirlinga', coords: [20.8880, 70.4010], type: 'temple' },
            { id: 'arrow_pillar', name: 'Baan Stambh (Arrow Pillar)', coords: [20.8875, 70.4012], type: 'landmark' },
            { id: 'triveni', name: 'Triveni Sangam', coords: [20.8950, 70.4150], type: 'waypoint' },
            { id: 'geeta', name: 'Geeta Mandir', coords: [20.8940, 70.4140], type: 'temple' },
            { id: 'beach', name: 'Somnath Beach', coords: [20.8870, 70.4000], type: 'waypoint' },
            { id: 'center_somnath', name: 'Somnath Central Hub', coords: [20.8880, 70.4010], type: 'pac' }
         ]);
      } else if (sector === 'all') {
         setNodes([
            { id: 'tirupati', name: 'Tirupati (Venkateswara)', coords: [13.6833, 79.3474], type: 'temple' },
            { id: 'vijayawada', name: 'Vijayawada (Durga)', coords: [16.5150, 80.6050], type: 'temple' },
            { id: 'srisailam', name: 'Srisailam (Mallikarjuna)', coords: [16.0740, 78.8680], type: 'temple' },
            { id: 'simhachalam', name: 'Simhachalam (Narasimha)', coords: [17.7665, 83.2505], type: 'temple' },
            { id: 'annavaram', name: 'Annavaram (Satyanarayana)', coords: [17.281, 82.396], type: 'temple' },
            { id: 'sabarimala', name: 'Sabarimala (Ayyappa)', coords: [9.4333, 77.0833], type: 'temple' },
            { id: 'madurai_meenakshi', name: 'Madurai (Meenakshi)', coords: [9.9195, 78.1193], type: 'temple' },
            { id: 'varanasi_kashi', name: 'Varanasi (Kashi)', coords: [25.3109, 83.0107], type: 'temple' },
            { id: 'puri_jagannath', name: 'Puri (Jagannath)', coords: [19.8049, 85.8179], type: 'temple' },
            { id: 'kedarnath', name: 'Kedarnath (Shiva)', coords: [30.7352, 79.0669], type: 'temple' },
            { id: 'badrinath', name: 'Badrinath (Vishnu)', coords: [30.7433, 79.4938], type: 'temple' },
            { id: 'somnath', name: 'Somnath (Jyotirlinga)', coords: [20.8880, 70.4010], type: 'temple' }
         ]);
      } else {
         setNodes([
            { id: 'temple', name: 'Srivari Temple', coords: [13.6833, 79.3474], type: 'temple' },
            { id: 'vqc', name: 'VQC Complex', coords: [13.6850, 79.3480], type: 'queue' },
            { id: 'alipiri', name: 'Alipiri Gate', coords: [13.6500, 79.4000], type: 'waypoint' },
            { id: 'cloak_room_main', name: 'Main Cloak Room (Locker)', coords: [13.6842, 79.3508], type: 'locker' },
            { id: 'toilet_complex_1', name: 'Toilet Complex 01', coords: [13.6843, 79.3512], type: 'toilet' },
            { id: 'toilet_complex_2', name: 'Toilet Complex 02', coords: [13.6825, 79.3465], type: 'toilet' },
            { id: 'PAC1', name: 'PAC-1 (Srinivasam)', coords: [13.6285, 79.4215], type: 'pac' },
            { id: 'PAC2', name: 'PAC-2 (Vishnu Nivasam)', coords: [13.6280, 79.4195], type: 'pac' },
            { id: 'PAC3', name: 'PAC-3 (Alipiri)', coords: [13.6505, 79.4005], type: 'pac' },
            { id: 'PAC4', name: 'PAC-4 (Madhavan)', coords: [13.6295, 79.4175], type: 'pac' },
            { id: 'PAC5', name: 'PAC-5 (Venkatadri)', coords: [13.6780125, 79.352546875], type: 'pac' },
            { id: 'railway_station', name: 'Tirupati Station', coords: [13.6276, 79.4190], type: 'station' },
            { id: 'bus_stand', name: 'Alipiri Bus Complex', coords: [13.6490, 79.4010], type: 'transit' },
            { id: 'priority_counter', name: 'Priority Darshan Counter', coords: [13.6828, 79.3470], type: 'health' },
            { id: 'medical_center', name: 'Main Medical Center', coords: [13.6845, 79.3505], type: 'health' },
            { id: 'HUB6', name: 'Hub 6', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB7', name: 'Hub 7', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB8', name: 'Hub 8', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB9', name: 'Hub 9', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB10', name: 'Hub 10', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB11', name: 'Hub 11', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB12', name: 'Hub 12', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB13', name: 'Hub 13', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB14', name: 'Hub 14', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB15', name: 'Hub 15', coords: [13.6288, 79.4192], type: 'pac' },
            { id: 'HUB16', name: 'Hub 16', coords: [13.6288, 79.4192], type: 'pac' }
         ]);
      }
   }, [sector]);

   const tacticalPaths = Array.isArray(advisoryData) ? advisoryData.filter(a => a.tactical_path && Array.isArray(a.tactical_path)) : [];

   const getStatusOfNode = (nodeId) => {
      const crowd = crowdData?.find(c => c.id === nodeId);
      if (crowd) return crowd;
      const locker = lockerData?.find(l => l.id === nodeId);
      return locker;
   };

   const visibleNodes = nodes.filter(node => {
      if (node.type === 'pac' || node.type === 'locker') return showPACMarkers;
      if (['temple', 'queue', 'service', 'landmark', 'health', 'medical', 'toilet'].includes(node.type)) return showCrowdMarkers;
      return true;
   });

    if (!isValidCenter) return null;

   return (
      <div ref={setPortalContainer} className="w-full h-full relative group">
         <div className={`absolute inset-0 z-[1000] pointer-events-none transition-all duration-[3000ms] ease-in-out ${existingData?.grid_health < 60 ? 'bg-red-900/10' :
            sector === 'tirupati' ? 'bg-yellow-500/5' :
               sector === 'vijayawada' ? 'bg-emerald-500/5' :
                  sector === 'sabarimala' ? 'bg-orange-500/5' :
                     sector === 'srisailam' ? 'bg-indigo-500/5' :
                        'bg-blue-500/5'
            } mix-blend-overlay`} />

         {showWeather && (existingData?.weather?.condition === 'RAIN' || existingData?.weather?.condition === 'STORM' || true) && (
            <div className={`absolute inset-0 z-[1001] pointer-events-none transition-opacity duration-1000 ${existingData?.weather?.condition === 'STORM' ? 'bg-indigo-900/25 blur-[1px]' : 'bg-blue-900/15'
               }`} />
         )}

         <TacticalScanner />

         <MapContainer center={mapView.center} zoom={mapView.zoom} className="w-full h-full" zoomControl={false}>
            <AskMapController 
               onAskMapContext={onAskMapContext} 
               sector={sector} 
               nodes={nodes} 
               userLocation={userLocation} 
               portalTarget={portalContainer}
               onSmartNavigate={(origin, dest) => startNavigation(dest.coords, dest.name, navMode, origin)} 
            />

            {activeMapLayer === 'roads' && <TileLayer url={GOOGLE_ROADS} attribution='&copy; Google Maps' />}
            {activeMapLayer === 'satellite' && <TileLayer url={GOOGLE_SATELLITE} attribution='&copy; Google Maps' />}
            {activeMapLayer === 'terrain' && <TileLayer url={GOOGLE_TERRAIN} attribution='&copy; Google Maps' />}
            {activeMapLayer === 'traffic' && <TileLayer url={GOOGLE_TRAFFIC} attribution='&copy; Google Maps' />}
            {activeMapLayer === 'dark' && <TileLayer url={CARTO_DARK} attribution='&copy; CartoDB' />}

            <MapController center={mapView.center} zoom={mapView.zoom} />
            <MapClickHandler onMapClick={async (coords) => {
               // Show a loading state temporarily
               setNavTarget({ name: 'Detecting Location...', coords });
               setNavPanelOpen(true);
               const name = await reverseGeocode(coords[0], coords[1]);
               startNavigation(coords, name, navMode);
            }} />
            <ZoomControl position="bottomleft" />
            <ScaleControl position="bottomleft" />
            <CompassControl onLocateMe={locateMe} isLocating={isLocating} />
            <MapSearch mapQuery={mapQuery} setMapQuery={setMapQuery} onTempleRespond={(coords, name) => {
               try {
                  if (coords && Array.isArray(coords) && coords.length === 2) {
                     // Use startNavigation so user can immediately navigate to the temple
                     startNavigation(coords, name, navMode);
                  }
               } catch (e) { }
            }} />

            {/* Toast */}
            {toast && (
               <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[40000] pointer-events-none">
                  <div className={`px-4 py-2 rounded-2xl shadow-xl text-sm font-black text-white ${toast.type === 'error' ? 'bg-red-600' : 'bg-slate-900'}`}>
                     {toast.message}
                  </div>
               </div>
            )}
            <CoordinateDisplay />
            {/* <SectorHUD sector={sector} health={existingData?.grid_health} /> */}

            {userLocation && (
               <Marker position={userLocation} icon={createUserLocationIcon()} zIndexOffset={10000}>
                  <Popup className="sacred-popup">
                     <div className="p-2 flex flex-col gap-1 items-center">
                        <span className="text-[10px] font-black text-slate-900 uppercase">Your Position</span>
                        <span className="text-[8px] text-slate-500 uppercase tracking-widest">GPS Position Locked</span>
                     </div>
                  </Popup>
               </Marker>
            )}

            {roadRoute && <RouteRenderer points={roadRoute.coordinates} info={roadRoute} />}
            {showEvacuationRoutes && <EvacuationOverlay sector={sector} />}
            {isOptimizing && <OptimizationOverlay sector={sector} />}

            {/* Phase1 overlays */}
            {showHeatmapOverlay && <HeatmapOverlay sector={sector} />}
            {showPOIsOverlay && <MapPOILayer sector={sector} onNavigate={(coords, name) => {
               try {
                  if (coords && Array.isArray(coords) && coords.length === 2) {
                     setMapView({ center: coords, zoom: 15 });
                     startNavigation(coords, name || 'Point of Interest');
                  }
               } catch (e) { }
            }} />}

            {tacticalPaths.map((tp, idx) => (
               <Polyline key={idx} positions={tp.tactical_path} pathOptions={{ color: '#6366f1', weight: 4, opacity: 0.6, dashArray: '5, 5' }} />
            ))}

            {showGhatTraffic && (
               <React.Fragment>
                  <Polyline positions={ghatRoadPaths.upward_path} pathOptions={{ color: '#eab308', weight: 4, opacity: 0.6, dashArray: '10, 10' }} />
                  <Polyline positions={ghatRoadPaths.downward_path} pathOptions={{ color: '#6366f1', weight: 4, opacity: 0.6, dashArray: '10, 10' }} />
                  <VehicleFlow path={ghatRoadPaths.upward_path} color="#eab308" density={trafficData?.up_ghat?.density} />
                  <VehicleFlow path={ghatRoadPaths.downward_path} color="#6366f1" density={trafficData?.down_ghat?.density} />
               </React.Fragment>
            )}

            {showTransit && <TransitFleetLayer fleet={transitFleet} nodes={nodes} />}

            {visibleNodes.map(node => {
               const isGlobalHub = sector === 'all';
               const status = getStatusOfNode(node?.id);
               const healthValue = parseInt(status?.health) || 88;
               const isHazard = status?.status === 'CRITICAL' || status?.status === 'FULL' || (isGlobalHub && healthValue < 50);

               let statusColor = '#94a3b8';
               if (status) {
                  if (status.status === 'CRITICAL' || status.status === 'FULL') statusColor = '#ef4444';
                  else if (status.status === 'HEAVY' || status.status === 'LIMITED') statusColor = '#f97316';
                  else if (status.status === 'MODERATE') statusColor = '#eab308';
                  else if (status.status === 'NORMAL' || status.status === 'AVAILABLE') statusColor = '#10b981';
               }

               return (
                  <React.Fragment key={node.id}>
                     {(node?.coords && node.coords[0] !== undefined) && <DensityHeatmap coordinates={node.coords} status={status?.status} />}
                     <Marker
                        ref={(el) => { try { if (el && node && node.id) markerRefs.current[String(node.id).toLowerCase()] = el; } catch (e) { } }}
                        position={node?.coords || [0, 0]}
                        icon={isGlobalHub ? createTempleNodeIcon(node?.name?.split(' ')[0], statusColor, status?.health || 92) : createStatusIcon(status?.status || 'NORMAL', statusColor, node?.type, status?.count || status?.info, isHazard)}
                        zIndexOffset={String(activeNodeId).toLowerCase() === String(node.id).toLowerCase() ? 5000 : 100}
                        eventHandlers={{
                           click: () => {
                              if (node.type === 'temple') {
                                 window.dispatchEvent(new CustomEvent('darshan:temple-clicked', { 
                                    detail: { id: node.id, name: node.name, sector: sector } 
                                 }));
                              }
                           }
                        }}
                     >
                        <Popup className="sacred-popup">
                           <div className="p-3 min-w-[320px] bg-slate-950/95 backdrop-blur-2xl border border-white/20 rounded-[2rem] flex flex-col gap-4 shadow-[0_30px_100px_rgba(0,0,0,0.5)] overflow-hidden">
                              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                                       <Landmark size={20} className="text-yellow-500" />
                                    </div>
                                    <span className="text-sm font-black text-white uppercase tracking-tighter">{node.name}</span>
                                 </div>
                                 <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${status?.status === 'NORMAL' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                    {status?.status || 'OPERATIONAL'}
                                 </div>
                              </div>

                              {node.type === 'temple' ? (
                                 <HistoricalTimeline 
                                    templeName={node.name} 
                                    timeline={templeHistoryData[node.id === 'temple' ? sector : node.id]?.timeline || []} 
                                    nearby={templeHistoryData[node.id === 'temple' ? sector : node.id]?.nearby || []} 
                                 />
                              ) : (
                                 <div className="flex flex-col gap-3">
                                    <div className="flex flex-col gap-1.5">
                                       <div className="flex items-center justify-between">
                                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Stability Index</span>
                                          <span className="text-[10px] font-black text-white">{status?.info?.split(' ')[0] || '100%'}</span>
                                       </div>
                                       <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                          <div className={`h-full transition-all duration-1000 ${status?.status === 'NORMAL' ? 'bg-emerald-500' : 'bg-orange-500'}`} style={{ width: status?.info?.split(' ')[0] || '100%' }} />
                                       </div>
                                    </div>

                                    <div className="mt-1 p-3 rounded-[1.5rem] bg-white/5 border border-white/10">
                                       <div className="flex items-center gap-2 mb-2">
                                          <Bot size={12} className="text-yellow-500" />
                                          <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest">Travel Recommendation</span>
                                       </div>
                                       <p className="text-[10px] text-slate-300 font-medium leading-relaxed">
                                          {status?.status === 'HEAVY'
                                             ? 'AI Insight: Significant pressure detected. Buffer arrival by 45 mins for optimal experience.'
                                             : 'AI Insight: Optimal grid flow. Proceed to primary hub for seamless darshan.'}
                                       </p>
                                    </div>
                                 </div>
                              )}

                              {/* 🧭 NAVIGATE HERE BUTTON */}
                              <button
                                 onClick={() => startNavigation(node.coords, node.name, navMode)}
                                 className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.15em] flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                              >
                                 🧭 Navigate Here
                              </button>

                              {isGlobalHub && onHubSelect && (
                                 <button
                                    onClick={() => onHubSelect(node.id)}
                                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all border border-yellow-400/30"
                                 >
                                    <Zap size={14} className="animate-pulse" /> Explore Sacred Hub
                                 </button>
                              )}
                           </div>
                        </Popup>
                     </Marker>
                  </React.Fragment>
               );
            })}

            {highlightCoords && (
               <React.Fragment>
                  <Circle
                     center={highlightCoords}
                     radius={60}
                     pathOptions={{ color: '#fffb00', weight: 2, opacity: 0.95, fillColor: '#fffb00', fillOpacity: 0.12, className: 'ai-highlight-pulse' }}
                  />
                  <Circle
                     center={highlightCoords}
                     radius={140}
                     pathOptions={{ color: '#ffb703', weight: 1, opacity: 0.55, fillColor: 'transparent', className: 'ai-highlight-outer' }}
                  />

                  {(crowdMoodData?.zones || []).map((zone, idx) => {
                     let color = '#10b981';
                     if (zone.risk_level === 'CRITICAL' || zone.score < 40) color = '#ef4444';
                     else if (zone.risk_level === 'HIGH' || zone.score < 60) color = '#f97316';
                     else if (zone.risk_level === 'ELEVATED') color = '#eab308';
                     if (!zone.lat || !zone.lng) return null;
                     return (
                        <React.Fragment key={`mood-zone-${idx}`}>
                           <PsychologicalStressHeatmap coordinates={[zone.lat, zone.lng]} mood={zone} />
                           <Circle center={[zone.lat, zone.lng]} radius={400} pathOptions={{ fillColor: color, fillOpacity: 0.15, color: color, weight: 1, opacity: 0.3, className: 'animate-pulse-slow' }}>
                              <Tooltip direction="top" className="bg-slate-900 border-none text-white font-bold shadow-xl">
                                 <div className="flex flex-col gap-1">
                                    <span className="text-[10px] text-slate-300 uppercase tracking-widest">{zone.zone}</span>
                                    <span className="text-xs">Safety Score: {zone.score}%</span>
                                    <span className="text-[9px] text-slate-400">Status: {zone.status}</span>
                                 </div>
                              </Tooltip>
                           </Circle>
                        </React.Fragment>
                     );
                  })}
               </React.Fragment>
            )}

            {(crowdMoodData?.incidents || []).map(inc => (
               <Marker key={`cm-inc-${inc.id}`} position={[inc.lat, inc.lng]} icon={createIncidentIcon(inc.type)} zIndexOffset={9500}>
                  <Popup className="sacred-popup">
                     <div className="flex flex-col gap-1 min-w-[140px]">
                        <span className="text-[10px] font-black text-red-600 uppercase tracking-tighter">Sentinel Alert</span>
                        <div className="flex items-center gap-2">
                           <span className="text-[12px]">{inc.icon}</span>
                           <span className="text-[9px] font-black text-slate-700">{inc.type}</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-bold">{inc.ai_reasoning || 'Anomaly detected in crowd grid'}</span>
                        <span className="text-[7px] text-slate-400 font-mono mt-1 uppercase">Severity: {inc.severity}</span>
                     </div>
                  </Popup>
               </Marker>
            ))}

            {(existingData?.active_incidents || []).map(inc => (
               <Marker key={inc.id} position={inc.coords} icon={createIncidentIcon(inc.type)} zIndexOffset={9000}>
                  <Popup className="sacred-popup">
                     <div className="flex flex-col gap-1 min-w-[120px]">
                        <span className="text-[10px] font-black text-red-600 uppercase tracking-tighter">Emergency Report</span>
                        <div className="flex items-center gap-2">
                           <span className="text-[9px] font-black text-slate-700">{inc.type}</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-bold">Priority Mandate Required</span>
                     </div>
                  </Popup>
               </Marker>
            ))}
          </MapContainer>

          <VisualLayerPicker activeLayer={activeMapLayer} onSelect={setActiveMapLayer} />

          {/* 🧭 NAVIGATION PANEL */}
          {navPanelOpen && navTarget && (
             <div className="absolute top-6 left-20 z-[40000] w-[340px] bg-slate-950/90 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden pointer-events-auto text-white p-2 flex flex-col gap-2">
                {/* Header */}
                <div className="bg-gradient-to-br from-indigo-900/60 via-purple-900/40 to-slate-950/80 p-5 rounded-[2rem] border border-white/5 relative overflow-hidden">
                   {/* Decorative background aura */}
                   <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
                   
                   <div className="flex items-center justify-between mb-4 relative z-10">
                      <div className="flex items-center gap-2.5">
                         <div className="w-8 h-8 rounded-full bg-white/10 border border-white/10 flex items-center justify-center shadow-inner">
                            <span className="text-sm">🧭</span>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-[10px] font-black text-indigo-300 tracking-[0.2em] uppercase leading-none mb-0.5">Pilgrim Grid</span>
                            <span className="text-white font-black text-xs uppercase tracking-wider leading-none">Smart Navigator</span>
                         </div>
                      </div>
                      <button onClick={clearNavigation} className="w-8 h-8 bg-white/5 hover:bg-white/15 border border-white/10 rounded-full flex items-center justify-center text-white text-xs transition-all active:scale-90 cursor-pointer" title="Close Panel">✕</button>
                   </div>

                   <div className="bg-white/5 backdrop-blur-xl border border-white/5 rounded-2xl p-3.5 relative z-10">
                      <div className="text-[8px] text-slate-400 uppercase tracking-[0.15em] mb-1 font-black">Destination Target</div>
                      <div className="text-white font-black text-[13px] leading-tight mb-2 uppercase tracking-tight">{navTarget.name}</div>
                      {navRouteInfo && (
                         <div className="flex items-center gap-4 mt-2.5 border-t border-white/5 pt-2.5">
                            <div className="flex items-center gap-1.5">
                               <span className="text-xs text-indigo-400">🕐</span>
                               <span className="text-xs font-black text-slate-100">{navRouteInfo.duration}</span>
                            </div>
                            <div className="w-1 h-1 rounded-full bg-white/20" />
                            <div className="flex items-center gap-1.5">
                               <span className="text-xs text-indigo-400">📏</span>
                               <span className="text-xs font-black text-slate-100">{navRouteInfo.distance} km</span>
                            </div>
                            <div className="w-1 h-1 rounded-full bg-white/20" />
                            <div className="flex items-center gap-1.5 ml-auto bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-400/20">
                               <span className="text-[8px] font-black text-indigo-300 uppercase tracking-widest">ETA: {getETA(navRouteInfo.duration)}</span>
                            </div>
                         </div>
                      )}
                      {navRouteInfo && navRouteInfo.source === 'FALLBACK_STRAIGHT' && (
                          <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl relative z-10 font-outfit">
                             <div className="flex items-center gap-1.5 mb-1.5">
                                <span className="text-xs">⚠️</span>
                                <span className="text-[9px] font-black text-rose-300 tracking-wider uppercase">OSRM OFFLINE (501)</span>
                             </div>
                             <p className="text-[10px] font-bold text-slate-200 leading-normal">
                                Could not calculate road-following path. Straight-line fallback shown.
                             </p>
                             <details className="mt-2 group border border-white/5 bg-slate-950/70 rounded-lg overflow-hidden transition-all duration-150">
                                <summary className="flex items-center justify-between px-2.5 py-1.5 cursor-pointer text-[8px] font-black uppercase text-indigo-400 tracking-wider hover:bg-white/5 select-none">
                                   <span>Developer Diagnostic Code</span>
                                   <span className="text-[7px]">▼</span>
                                </summary>
                                <div className="p-3 border-t border-white/5 flex flex-col gap-2 font-mono text-[8px] leading-relaxed text-slate-300 select-text">
                                   <div>
                                      <span className="text-slate-500 uppercase tracking-wider block">Origin Coordinates:</span>
                                      <span className="text-rose-300 font-bold block">{JSON.stringify(navOrigin?.coords || userLocation)}</span>
                                   </div>
                                   <div>
                                      <span className="text-slate-500 uppercase tracking-wider block">Target Coordinates:</span>
                                      <span className="text-rose-300 font-bold block">{JSON.stringify(navTarget?.coords)}</span>
                                   </div>
                                   <div>
                                      <span className="text-slate-500 uppercase tracking-wider block">Terminal Test Command:</span>
                                      <pre className="mt-1 bg-slate-900 border border-white/5 p-2 rounded text-[7.5px] text-emerald-400 overflow-x-auto sacred-scrollbar">
{`curl "https://router.project-osrm.org/route/v1/driving/${(navOrigin?.coords || userLocation)?.[1]},${(navOrigin?.coords || userLocation)?.[0]};${navTarget?.coords?.[1]},${navTarget?.coords?.[0]}?geometries=geojson"`}
                                      </pre>
                                   </div>
                                </div>
                             </details>
                          </div>
                       )}
                   </div>
                </div>

                {/* Mode Selector */}
                <div className="px-4 py-2 border-b border-white/5">
                   <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.15em] mb-2.5">Recalculate Travel Mode</div>
                   <div className="flex gap-2">
                      {[['🚗','driving','Drive'],['🚶','walking','Walk'],['🥾','trek','Trek']].map(([icon,mode,label]) => (
                         <button key={mode} onClick={() => { setNavMode(mode); startNavigation(navTarget.coords, navTarget.name, mode); }}
                            className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-2xl text-[9px] font-black transition-all transform hover:scale-[1.05] active:scale-95 cursor-pointer ${
                               navMode === mode 
                                  ? 'bg-gradient-to-br from-blue-500/80 to-indigo-600/80 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] border border-indigo-400/30' 
                                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                            }`}>
                            <span className="text-base">{icon}</span>
                            <span className="text-[8px] tracking-widest uppercase">{label}</span>
                         </button>
                      ))}
                   </div>
                </div>

                {/* Origin/Destination Timeline */}
                <div className="px-4 py-3.5 border-b border-white/5 flex gap-4">
                   <div className="flex flex-col items-center relative py-1 shrink-0">
                      <div className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-slate-950 flex items-center justify-center shadow-lg"><div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /></div>
                      <div className="w-px h-10 border-l border-dashed border-white/20 my-1.5" />
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center shadow-lg"><span className="text-[8px]">🙏</span></div>
                   </div>
                   <div className="flex-1 flex flex-col gap-3 justify-between">
                      <div className="flex flex-col">
                         <div className="text-[8px] text-slate-400 uppercase tracking-widest font-black leading-none mb-0.5">Start Point</div>
                         <div className="text-xs font-black text-white truncate max-w-[240px]">
                            {navOrigin ? navOrigin.name : (userLocationName || (userLocation ? `${userLocation[0].toFixed(4)}, ${userLocation[1].toFixed(4)}` : 'GPS Locating...'))}
                         </div>
                      </div>
                      <div className="flex flex-col">
                         <div className="text-[8px] text-slate-400 uppercase tracking-widest font-black leading-none mb-0.5">End Target</div>
                         <div className="text-xs font-black text-white truncate max-w-[240px]">{navTarget.name}</div>
                      </div>
                   </div>
                </div>

                {/* Sacred Stops & Turn-by-Turn Steps */}
                <div className="flex-1 flex flex-col max-h-[220px] overflow-y-auto pr-1 select-none scrollbar-thin">
                   {/* Sacred Waypoints from backend */}
                   {navRouteInfo?.sacredWaypoints?.length > 0 && (
                      <div className="px-4 py-2 border-b border-white/5">
                         <div className="text-[8px] font-black text-yellow-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                            <span>🛕</span>
                            <span>Sacred Stops on This Route</span>
                         </div>
                         {navRouteInfo.sacredWaypoints.map((wp, i) => (
                            <div key={i} className="flex items-start gap-2.5 py-2 border-b border-white/5 last:border-0">
                               <span className="text-sm shrink-0">📍</span>
                               <div>
                                  <div className="text-[11px] font-black text-slate-200">{wp.name}</div>
                                  <div className="text-[9px] text-slate-400 leading-relaxed font-medium">{wp.note}</div>
                               </div>
                            </div>
                         ))}
                      </div>
                   )}

                   {/* Turn-by-turn steps */}
                   {navRouteInfo?.steps && navRouteInfo.steps.length > 0 && (
                      <div className="px-4 py-2">
                         <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Detailed Turn-by-Turn Guide</div>
                         {navRouteInfo.steps.slice(0,12).map((step, i) => {
                            const name = step.name || '';
                            const maneuver = step.maneuver?.type || 'continue';
                            const dist = step.distance > 1000 ? `${(step.distance/1000).toFixed(1)} km` : `${Math.round(step.distance)} m`;
                            const icon = maneuver.includes('left') ? '↰' : maneuver.includes('right') ? '↱' : maneuver === 'arrive' ? '🏁' : '↑';
                            return (
                               <div key={i} className={`flex items-center gap-3 py-2 border-b border-white/5 last:border-0 ${maneuver === 'arrive' ? 'text-emerald-400 font-black' : ''}`}>
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${maneuver === 'arrive' ? 'bg-emerald-500/20' : 'bg-white/5'}`}>{icon}</div>
                                  <div className="flex-1">
                                     <div className="text-[11px] font-bold text-slate-200 leading-tight">{name || (maneuver === 'depart' ? 'Start route' : maneuver === 'arrive' ? 'Arrive at destination' : `${maneuver}`)}</div>
                                  </div>
                                  <span className="text-[9px] text-slate-400 font-mono shrink-0">{dist}</span>
                               </div>
                            );
                         })}
                      </div>
                   )}

                   {/* Congestion Warning Badge */}
                   <div className="px-4 py-2 mt-2">
                      <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-xl flex items-start gap-2.5">
                         <span className="text-yellow-500 text-sm animate-pulse shrink-0">🚦</span>
                         <div className="flex-1">
                            <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest block mb-0.5">Live Grid Congestion Insight</span>
                            <p className="text-[9px] text-slate-300 font-medium leading-relaxed">
                               {navRouteInfo && navRouteInfo.distance > 5
                                  ? "Traffic flow standard. Buffer and queue entry points are clear at main security lines."
                                  : "Dynamic path synchronization active. Optimized pathways selected to avoid peak pilgrim crowds near temple base."}
                            </p>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Center Route on Map */}
                <div className="p-2 bg-white/5 rounded-[2rem] border border-white/5">
                   <button
                      onClick={() => {
                         if (navRouteInfo && navRouteInfo.coordinates.length > 0) {
                            const mid = navRouteInfo.coordinates[Math.floor(navRouteInfo.coordinates.length / 2)];
                            setMapView({ center: mid, zoom: 14 });
                         }
                      }}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500/80 to-green-600/80 text-white font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow hover:shadow-lg transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                   >
                      📍 Center Route on Map
                   </button>
                </div>
             </div>
          )}

         {toast && (
            <div className="absolute top-6 right-6 z-[30000]">
               <div className="bg-slate-900/95 text-white px-4 py-2 rounded-xl shadow-2xl border border-white/10 font-black text-sm">
                  {toast}
               </div>
            </div>
         )}

         {/* 📡 MISSION INTELLIGENCE TICKER (V12.0) — HIDDEN */}
         <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[20000] w-[80%] max-w-[1200px] hidden">
            <div className="bg-slate-950/80 backdrop-blur-2xl border border-white/10 rounded-2xl h-10 flex items-center overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
               <div className="flex items-center gap-2 px-4 h-full bg-yellow-500/10 border-r border-white/10 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                  <span className="text-[9px] font-black text-yellow-500 uppercase tracking-widest whitespace-nowrap">Neural Live Ticker</span>
               </div>
               <div className="flex-1 overflow-hidden relative h-full">
                  <div className="flex items-center gap-12 animate-ticker-scroll px-8 h-full whitespace-nowrap">
                     <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter flex items-center gap-2">
                        <Terminal size={12} className="text-yellow-500" />
                        [DIRECTIVE: {sector?.toUpperCase()}] Mission pulse stable at {existingData?.grid_health || 88}% effectiveness.
                     </span>
                     <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter flex items-center gap-2">
                        <Activity size={12} className="text-emerald-500" />
                        [FLEET] {(transitFleet?.length || 0)} Sacred Vehicles active on the grid. Synchronizing 30s heartbeats.
                     </span>
                     <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter flex items-center gap-2">
                        <ShieldAlert size={12} className="text-indigo-500" />
                        [SECURITY] Zero unauthorized anomalies detected. Aura shifting engaged for {sector?.toUpperCase()} hub.
                     </span>
                     <span className="text-[10px] font-bold text-white/90 uppercase tracking-tighter flex items-center gap-2">
                        <CloudRain size={12} className="text-blue-500" />
                        [METEO] Current window optimal for {sector?.toUpperCase()} darshan. Humidity shifting by 2%.
                     </span>
                  </div>
               </div>
            </div>
         </div>

         <style>{`
            @keyframes ticker-scroll {
               0% { transform: translateX(10%); }
               100% { transform: translateX(-100%); }
            }
            .animate-ticker-scroll {
               animation: ticker-scroll 45s linear infinite;
            }
            .animate-pulse-slow {
               animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
            .ai-highlight-pulse {
               animation: pulse 1.8s ease-out 3; /* finite 3 pulses */
            }
            .ai-highlight-outer {
               animation: pulse 2.6s ease-out 2; /* outer rings fewer repeats */
            }
            @keyframes pulse {
               0% { transform: scale(0.8); opacity: 0.9; }
               50% { transform: scale(1.08); opacity: 0.4; }
               100% { transform: scale(0.9); opacity: 0.0; }
            }
         `}</style>
      </div>
   );
};

export default GisMap;
