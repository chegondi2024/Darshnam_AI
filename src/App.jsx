import React, { useState, useCallback, useEffect, lazy, Suspense, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Shield, Map as MapIcon, Database, Activity, Zap, LayoutDashboard, LayoutGrid, Settings, Sun, Bell, Eye, EyeOff, Bot, User, Users, Cpu, Calendar, AlertTriangle, ScrollText, ArrowLeft, Home, HelpCircle } from 'lucide-react';

// UI SHARDS (LAZY LOADING)
const GisMap = lazy(() => import('./components/GisMap'));
const AiChatbot = lazy(() => import('./components/AiChatbot'));
const SectorIntelligence = lazy(() => import('./components/SectorIntelligence'));
const RitualLogs = lazy(() => import('./components/RitualLogs'));
const GlobalHubTelemetry = lazy(() => import('./components/GlobalHubTelemetry'));
const VoiceController = lazy(() => import('./components/VoiceController'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const UnifiedDashboard = lazy(() => import('./components/UnifiedDashboard'));
const PilgrimPassport = lazy(() => import('./components/PilgrimPassport'));
const GeoVisionScanner = lazy(() => import('./components/GeoVisionScanner'));
const PilgrimPlanner = lazy(() => import('./components/PilgrimPlanner'));
const DarshanForecaster = lazy(() => import('./components/DarshanForecaster'));
const EmergencyReporter = lazy(() => import('./components/EmergencyReporter'));
const DevoteeCommunity = lazy(() => import('./components/DevoteeCommunity'));
const SpiritualTracker = lazy(() => import('./components/SpiritualTracker'));
const TempleDiscovery = lazy(() => import('./components/TempleDiscovery'));
const SpiritualAIToolkit = lazy(() => import('./components/SpiritualAIToolkit'));
const AiBhogAdvisor = lazy(() => import('./components/AiBhogAdvisor'));
const AiTempleHistorian = lazy(() => import('./components/AiTempleHistorian'));
import PilgrimGuide from './components/PilgrimGuide';
import LostAndFound from './components/LostAndFound';
import NavDock from './components/NavDock';
import PilgrimLiveFeed from './components/PilgrimLiveFeed';
import MissionNotifications from './components/MissionNotifications';
import { callAI } from './services/aiProvider';
import { detectAndResolveRoute } from './services/universalRouteParser';
import { getOptimalVisitWindow, predictWaitTimeHours } from './services/predictionService';
import { panchangamService } from './services/panchangamService';
import { persistenceService } from './services/persistenceService';
import { correctNearest } from './services/spellCorrector';

// SHARED SERVICES (STATIC)
import { fetchRealTimeStatus, fetchTransitFleet, fetchAllSectorsData, fetchAiContext, submitIncident, subscribeToLiveTelemetry } from './services/liveDataService';
import ErrorBoundary from './components/ErrorBoundary';
import { requestNotificationPermission, sendNeuralNotification, checkWaitTimeAlerts, checkPredictiveAlerts } from './services/notificationManager';
import * as predictionService from './services/predictionService';
import { crowdMoodService } from './services/crowdMoodService';

const App = () => {
   const [activeSector, setActiveSector] = useState(null);
   const [hubNameForAi, setHubNameForAi] = useState('Tirupati Balaji Temple');
   const [isOverseer, setIsOverseer] = useState(false);
   const [mapView, setMapView] = useState({ center: [13.6833, 79.3474], zoom: 14 });
   const [activeNodeId, setActiveNodeId] = useState(null);
   const [showIntelligence, setShowIntelligence] = useState(true);
   const [isMapVisible, setIsMapVisible] = useState(true);
   const [isChatOpen, setIsChatOpen] = useState(false);
   const [showPassport, setShowPassport] = useState(false);
   const [showPlanner, setShowPlanner] = useState(false);
   const [showForecaster, setShowForecaster] = useState(false);
   const [showEmergency, setShowEmergency] = useState(false);
   const [showLogs, setShowLogs] = useState(false);
   const [showGlobalTelemetry, setShowGlobalTelemetry] = useState(false);
   const [showCommunity, setShowCommunity] = useState(false);
   const [showTracker, setShowTracker] = useState(false);
   const [showDiscovery, setShowDiscovery] = useState(false);
   const [showGuide, setShowGuide] = useState(false);
   const [showLostFound, setShowLostFound] = useState(false);
   const [isVisionActive, setIsVisionActive] = useState(false);
   const [visionDensity, setVisionDensity] = useState(0);
   const [isAiToolkitOpen, setIsAiToolkitOpen] = useState(false);
   const [activeAiFeature, setActiveAiFeature] = useState(null);

   const prevDataRef = useRef(null);
   const pendingFlyToRef = useRef(null);

   // SYNC METADATA
   const [nextSyncIn, setNextSyncIn] = useState(30);
   const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString());

   // LAYER VISIBILITY STATES
   const [showGhatTraffic, setShowGhatTraffic] = useState(true);
   const [showPACMarkers, setShowPACMarkers] = useState(true);
   const [showCrowdMarkers, setShowCrowdMarkers] = useState(true);
   const [showEvacuationRoutes, setShowEvacuationRoutes] = useState(false);
   const [showWeather, setShowWeather] = useState(false);
   const [showTransit, setShowTransit] = useState(true);
   const [showGoogleTraffic, setShowGoogleTraffic] = useState(false);
   const [isOptimizing, setIsOptimizing] = useState(false);
   const [isLivePulse, setIsLivePulse] = useState(false);

   const [aiTriggerQuery, setAiTriggerQuery] = useState(null);
   const [liveData, setLiveData] = useState(null);
   const [transitFleet, setTransitFleet] = useState([]);
   const [activeRoute, setActiveRoute] = useState(null);
   const [activeRouteLabel, setActiveRouteLabel] = useState(null);

   // GLOBAL GRID SYNC: TELEMETRY POLLING FOR TICKER
   const [globalGrid, setGlobalGrid] = useState(null);
   const [crowdIntelligence, setCrowdIntelligence] = useState(null);

   // Set Production Title
   useEffect(() => {
      document.title = "Darshanam AI | Live Mission Control Grid";
   }, []);

   useEffect(() => {
      if (!import.meta.env.DEV) return;
      const params = new URLSearchParams(window.location.search);
      const shouldOpenVision =
         params.get('devOpenVision') === '1' ||
         params.get('devVision') === '1' ||
         String(params.get('devFeature') || '').toLowerCase() === 'vision';

      if (!shouldOpenVision) return;

      setActiveSector((prev) => prev || 'tirupati');
      setIsAiToolkitOpen(false);
      setActiveAiFeature('vision');
      setIsVisionActive(true);

      // Keep this as a one-shot trigger to prevent repeated modal opens on reload.
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('devOpenVision');
      nextUrl.searchParams.delete('devVision');
      nextUrl.searchParams.delete('devFeature');
      const nextSearch = nextUrl.searchParams.toString();
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextSearch ? `?${nextSearch}` : ''}${nextUrl.hash}`);
   }, []);

   // INITIALIZE NEURAL NOTIFICATIONS & GRID HANDLERS
   React.useEffect(() => {
      requestNotificationPermission().then(granted => {
         if (granted) console.log('[NEURAL-GRID] Notification Permission Granted.');
      });

      // Global listener for ask-map events from any map controller fallback
      const handler = (e) => {
         try {
            const p = e?.detail?.payload || e?.detail;
            if (p) {
               setAiTriggerQuery(p);
               setIsChatOpen(true);
            }
         } catch (err) { }
      };
      window.addEventListener('darshan:ask-map', handler);

      // Global listener for POI Ask AI clicks
      const templeClickHandler = (e) => {
         try {
            const { name } = e?.detail || {};
            if (name) {
               setAiTriggerQuery(`Tell me the history and sacred stories of ${name}`);
               setIsChatOpen(true);
            }
         } catch (err) { }
      };
      window.addEventListener('darshan:temple-clicked', templeClickHandler);
      // Simulation listener for dev/testing: inject map_commands directly
      const simHandler = (e) => {
         try {
            const payload = e?.detail || {};
            const cmds = payload.map_commands || [];
            if (!Array.isArray(cmds)) return;
            cmds.forEach(cmd => {
               if (cmd.action === 'set_view') {
                  if (cmd.center) updateMapView({ center: cmd.center, zoom: cmd.zoom || 16 });
                  if (cmd.id || cmd.label) {
                     setActiveNodeId(cmd.id || cmd.label);
                  }
               }
               if (cmd.action === 'draw_route' && cmd.points) {
                  setActiveRoute(cmd.points);
                  if (cmd.points && cmd.points[0]) updateMapView({ center: cmd.points[0], zoom: cmd.zoom || 17 });
               }
            });
         } catch (err) {
            console.error('Simulated map cmd error', err);
         }
      };
      window.addEventListener('darshan:simulate-map-cmd', simHandler);

      const resetHandler = () => {
         if (activeSector === 'tirupati' || !activeSector) updateMapView({ center: [13.6833, 79.3474], zoom: 14 });
         else if (activeSector === 'vijayawada') updateMapView({ center: [16.5150, 80.6050], zoom: 15 });
         else if (activeSector === 'srisailam') updateMapView({ center: [16.0740, 78.8680], zoom: 15 });
         else if (activeSector === 'simhachalam') updateMapView({ center: [17.7665, 83.2505], zoom: 15 });
         else if (activeSector === 'annavaram') updateMapView({ center: [17.281, 82.396], zoom: 15 });
         else if (activeSector === 'sabarimala') updateMapView({ center: [9.4333, 77.0833], zoom: 14 });
         else if (activeSector === 'madurai_meenakshi') updateMapView({ center: [9.9195, 78.1193], zoom: 15 });
         else if (activeSector === 'varanasi_kashi') updateMapView({ center: [25.3109, 83.0107], zoom: 15 });
         else if (activeSector === 'puri_jagannath') updateMapView({ center: [19.8049, 85.8179], zoom: 15 });
         else if (activeSector === 'kedarnath') updateMapView({ center: [30.7352, 79.0669], zoom: 14 });
         else if (activeSector === 'badrinath') updateMapView({ center: [30.7433, 79.4938], zoom: 14 });
         else if (activeSector === 'somnath') updateMapView({ center: [20.8880, 70.4010], zoom: 15 });
      };
      window.addEventListener('darshan:request-map-reset', resetHandler);

      const openLostFoundHandler = () => setShowLostFound(true);
      window.addEventListener('darshan:open-lost-found', openLostFoundHandler);

      return () => {
         window.removeEventListener('darshan:ask-map', handler);
         window.removeEventListener('darshan:temple-clicked', templeClickHandler);
         window.removeEventListener('darshan:simulate-map-cmd', simHandler);
         window.removeEventListener('darshan:request-map-reset', resetHandler);
         window.removeEventListener('darshan:open-lost-found', openLostFoundHandler);
      };
   }, []);

   useEffect(() => {
      requestNotificationPermission().then(granted => {
         if (granted) console.log("🔔 Neural Alerts Engaged");
      });
   }, []);

   useEffect(() => {
      const DASHBOARD_REFRESH_MS = 10 * 60 * 1000;
      const syncGlobal = async () => {
         try {
            const hubData = await fetchAllSectorsData();
            setGlobalGrid(hubData);
         } catch (e) {
            console.error("Global Grid Sync Failed:", e);
         }
      };
      syncGlobal();
      const interval = setInterval(syncGlobal, DASHBOARD_REFRESH_MS); // 10-minute auto-refresh (Tactical Grid)
      return () => clearInterval(interval);
   }, []);

   // CROWD MOOD SYNC (V13.0 Integration)
   useEffect(() => {
      const DASHBOARD_REFRESH_MS = 10 * 60 * 1000;
      const syncCrowdMood = async () => {
         const result = await crowdMoodService.getCurrentMood(activeSector);
         if (result.success) {
            setCrowdIntelligence(result.data);
         }
      };
      syncCrowdMood();
      const moodInterval = setInterval(syncCrowdMood, DASHBOARD_REFRESH_MS); // 10-minute auto-refresh (Sentiment Sync)
      return () => clearInterval(moodInterval);
   }, [activeSector]);

   // SECTOR BOUNDS & COORDS
   useEffect(() => {
      // If a specific fly-to target was queued (e.g. PAC-5 from landing page chatbot),
      // apply it instead of the default sector center so the map lands on the right spot.
      if (pendingFlyToRef.current) {
         updateMapView(pendingFlyToRef.current);
         pendingFlyToRef.current = null;
         return;
      }
      if (activeSector === 'tirupati') {
         updateMapView({ center: [13.6833, 79.3474], zoom: 14 });
      } else if (activeSector === 'srisailam') {
         updateMapView({ center: [16.0740, 78.8680], zoom: 15 });
      } else if (activeSector === 'simhachalam') {
         updateMapView({ center: [17.7665, 83.2505], zoom: 15 });
      } else if (activeSector === 'annavaram') {
         updateMapView({ center: [17.281, 82.396], zoom: 15 });
      } else if (activeSector === 'vijayawada') {
         updateMapView({ center: [16.5150, 80.6050], zoom: 15 });
      } else if (activeSector === 'sabarimala') {
         updateMapView({ center: [9.4333, 77.0833], zoom: 14 });
      } else if (activeSector === 'madurai_meenakshi') {
         updateMapView({ center: [9.9195, 78.1193], zoom: 15 });
      } else if (activeSector === 'varanasi_kashi') {
         updateMapView({ center: [25.3109, 83.0107], zoom: 15 });
      } else if (activeSector === 'puri_jagannath') {
         updateMapView({ center: [19.8049, 85.8179], zoom: 15 });
      } else if (activeSector === 'kedarnath') {
         updateMapView({ center: [30.7352, 79.0669], zoom: 14 });
      } else if (activeSector === 'badrinath') {
         updateMapView({ center: [30.7433, 79.4938], zoom: 14 });
      } else if (activeSector === 'somnath') {
         updateMapView({ center: [20.8880, 70.4010], zoom: 15 });
      }
   }, [activeSector]);

   // Safe map view updater: validates centers and emits debug event on invalid input
   const updateMapView = (view) => {
      try {
         const c = view && view.center;
         const valid = Array.isArray(c) && c.length === 2 && !Number.isNaN(Number(c[0])) && !Number.isNaN(Number(c[1]));
         if (!valid) {
            console.error('Attempt to set invalid mapView', view);
            try { window.dispatchEvent(new CustomEvent('darshan:bad-mapview', { detail: view })); } catch (e) { }
            return; // ignore invalid updates to avoid Leaflet crash
         }
      } catch (e) {
         console.error('updateMapView validation error', e, view);
         try { window.dispatchEvent(new CustomEvent('darshan:bad-mapview', { detail: view })); } catch (ee) { }
         return;
      }
      setMapView(view);
   };

   // 📡 TACTICAL SSE SUBSCRIPTION (V21.0)
   useEffect(() => {
      if (!activeSector) return;

      const syncData = async () => {
         try {
            const data = await fetchRealTimeStatus(activeSector, isOptimizing);
            setLiveData(data);
            setTransitFleet(fetchTransitFleet(activeSector));
            setLastSyncTime(new Date().toLocaleTimeString());
            setNextSyncIn(30);

            // AI Predictive Sentinel (V14.0)
            checkPredictiveAlerts(activeSector, data.grid_health, predictionService);
         } catch (e) {
            console.error("Initial Sync Failure:", e);
         }
      };

      syncData();

      console.log(`[GRID-SYNC] Initiating SSE Real-Time Handshake for ${activeSector}...`);
      const unsubscribe = subscribeToLiveTelemetry((pulse) => {
         // 1. Handle Real-Time Notifications
         if (pulse.type === 'MISSION_NOTIFICATION') {
            sendNeuralNotification(pulse.message, {
               body: `Sector: ${pulse.sector.toUpperCase()}`,
               tag: `mission-alert-${pulse.sector}`
            });
            // Also add to a local activity log if it existed
            return;
         }

         // 2. Update Live Telemetry
         const sectorData = pulse.sectors?.[activeSector];
          if (sectorData) {
             // Update live data for UI components
             setLiveData(prev => ({ ...prev, ...sectorData }));
             // Merge live sector data into globalGrid for GlobalHubTelemetry sync
             setGlobalGrid(prev => ({
                      ...(prev || {}),
               sectors: {
                         ...(prev?.sectors || {}),
                 [activeSector]: {
                            ...(prev?.sectors?.[activeSector] || {}),
                   ...sectorData
                 }
               }
             }));
             setIsLivePulse(true);
             setTimeout(() => setIsLivePulse(false), 1000);
             setLastSyncTime(new Date().toLocaleTimeString());
             setNextSyncIn(10); // Faster feedback on SSE pulse
          }
      });

      return () => {
         console.log(`[GRID-SYNC] Disconnecting SSE Stream.`);
         unsubscribe();
      };
   }, [activeSector, isOptimizing]);

   // NEURAL WATCHER: NOTIFICATION LOGIC (V7.0)
   useEffect(() => {
      if (liveData && prevDataRef.current && liveData.sector === prevDataRef.current.sector) {
         checkWaitTimeAlerts(prevDataRef.current, liveData);
      }
      prevDataRef.current = liveData;
   }, [liveData]);

   const handleAiMessage = useCallback(async (prompt) => {
      try {
         // ─── UNIVERSAL ROUTE RESOLVER (V1.0) ───
         // Detect "X to Y" navigation intent BEFORE calling the AI
         const routeResult = await detectAndResolveRoute(prompt);

         // ─── SPELL CORRECTION & PANCHANGAM INJECTION (V18.0) ───
         const correctionResult = correctNearest(prompt);
         const activePrompt = correctionResult.corrected;
         const panchangam = panchangamService.getDailyTimings();
         const pContext = `Today is ${panchangam.date}. Rahu Kalam: ${panchangam.rahuKalam}. Yamagandam: ${panchangam.yamagandam}. Ritual Suggestion: ${panchangam.ritualSuggestion}.`;

         const detectSectorChange = (promptText) => {
            const freeUnitRaw = data?.darshan_metrics?.free_waiting?.unit || 'H';
            const ticketUnitRaw = data?.darshan_metrics?.ticket_waiting?.unit || 'H';
            // Normalize unit to lowercase 'hr' without extra spaces
            const normalizeUnit = (u) => {
              const lowered = (u || '').toString().toLowerCase();
              if (lowered.startsWith('h')) return 'hr';
              return lowered;
            };
            const freeUnit = normalizeUnit(freeUnitRaw);
            const ticketUnit = normalizeUnit(ticketUnitRaw);
            // Construct wait string: value + space + unit (lowercase), e.g., "59 hr"
            const waitStr = (parts.free === '--' && parts.ticket === '--')
              ? '--'
              : `${parts.free}${freeUnit ? ' ' + freeUnit : ''}/${parts.ticket}${ticketUnit ? ' ' + ticketUnit : ''}`;
            const pLower = promptText.toLowerCase();
            const knownSectors = {
               tirupati: ['tirupati', 'venkateswara', 'tirumala'],
               vijayawada: ['vijayawada', 'kanaka', 'durga'],
               srisailam: ['srisailam', 'mallikarjuna'],
               simhachalam: ['simhachalam', 'narasimha'],
               annavaram: ['annavaram', 'satyanarayana'],
               sabarimala: ['sabarimala', 'ayyappa'],
               madurai_meenakshi: ['madurai', 'meenakshi'],
               varanasi_kashi: ['varanasi', 'kashi', 'banaras'],
               puri_jagannath: ['puri', 'jagannath'],
               kedarnath: ['kedarnath'],
               badrinath: ['badrinath'],
               somnath: ['somnath']
            };
            for (const [sId, keywords] of Object.entries(knownSectors)) {
               if (keywords.some(k => pLower.includes(k))) {
                  setActiveSector(sId);
                  setIsOverseer(false);
                  return sId;
               }
            }
            return null;
         };

         if (routeResult.isRoute) {
            // Fire all map commands (draw_route + set_view)
            routeResult.map_commands.forEach(cmd => {
               if (cmd.action === 'draw_route' && cmd.points) {
                  setActiveRoute(cmd.points);
                  setActiveRouteLabel(cmd.label || null);
               }
               if (cmd.action === 'set_view') {
                  updateMapView({ center: cmd.center, zoom: cmd.zoom || 8 });
               }
               if (cmd.action === 'draw_evac_route') {
                  setShowEvacuationRoutes(true);
               }
            });
            if (!isMapVisible) setIsMapVisible(true);
            
            detectSectorChange(prompt);

            return {
               explanation: `🗺️ Route from **${routeResult.from}** to **${routeResult.to}** is now drawn on the map. The blue path shows your road route. Tap the destination pin for details.`,
               map_commands: routeResult.map_commands,
            };
         }
         // ─────────────────────────────────────

         // --- PREDICTIVE WAIT TIME INJECTION ---
         const optimalWindow = getOptimalVisitWindow(activeSector || 'tirupati');
         const currentWait = predictWaitTimeHours(0, liveData?.grid_health || 100, activeSector || 'tirupati');

         const predictiveContext = `Current predicted wait: ${currentWait} hrs. Optimal visit window today is ${optimalWindow.startTime} to ${optimalWindow.endTime} (Saves ~${optimalWindow.savingPercent}% wait time).`;
         // ----------------------------------------

         // Call our unified AI provider (which tries backend local/external/RAG)
         const result = await callAI({
            prompt: activePrompt,
            context: `User is currently viewing sector: ${activeSector || 'Global'}. ${predictiveContext}. ${pContext}.`,
            sector: activeSector || 'tirupati'
         });

         const response = result.raw || {};

         // Standardize response structure
         const finalResponse = {
            explanation: response.answer || response.explanation || response.content || "I am processing your request...",
            map_commands: response.map_commands || [],
            darshan_summary: response.darshan_summary,
            lockers: response.lockers,
            pooja_data: response.pooja_data,
            festival_data: response.festival_data,
            virtual_darshan: response.virtual_darshan
         };

         // Handle map commands if any
         if (finalResponse.map_commands.length > 0) {
            finalResponse.map_commands.forEach(cmd => {
               if (cmd.action === 'set_view') {
                  updateMapView({ center: cmd.center, zoom: cmd.zoom || 16 });
                  if (cmd.id || cmd.label) setActiveNodeId(cmd.id || cmd.label);
               }
               if (cmd.action === 'draw_route' && cmd.points) {
                  setActiveRoute(cmd.points);
                  setActiveRouteLabel(cmd.label || null);
                  updateMapView({ center: cmd.points[0], zoom: cmd.zoom || 17 });
               }
               if (cmd.action === 'draw_evac_route') {
                  setShowEvacuationRoutes(true);
               }
            });

            detectSectorChange(prompt);
         }

         return finalResponse;
      } catch (error) {
         console.error("Neural AI Link Failure:", error);
         return {
            explanation: "I am having trouble connecting to the sacred grid. Please try again or use the manual controls.",
            map_commands: []
         };
      }
   }, [activeSector, updateMapView, isMapVisible]);

   const handleGridTour = async () => {
      const hubs = [
         { id: 'tirupati', name: 'Tirupati Sector', coords: [13.6833, 79.3474], zoom: 12 },
         { id: 'vijayawada', name: 'Vijayawada Sector', coords: [16.5150, 80.6050], zoom: 14 },
         { id: 'srisailam', name: 'Srisailam Sector', coords: [16.0740, 78.8680], zoom: 13 },
         { id: 'simhachalam', name: 'Simhachalam Sector', coords: [17.7665, 83.2505], zoom: 14 },
         { id: 'annavaram', name: 'Annavaram Sector', coords: [17.2810, 82.3960], zoom: 14 },
         { id: 'sabarimala', name: 'Sabarimala Sector', coords: [9.4346, 77.0814], zoom: 13 },
         { id: 'madurai_meenakshi', name: 'Madurai Sector', coords: [9.9195, 78.1193], zoom: 14 },
         { id: 'varanasi_kashi', name: 'Varanasi Sector', coords: [25.3109, 83.0107], zoom: 14 },
         { id: 'puri_jagannath', name: 'Puri Sector', coords: [19.8049, 85.8179], zoom: 14 },
         { id: 'kedarnath', name: 'Kedarnath Sector', coords: [30.7352, 79.0669], zoom: 14 },
         { id: 'badrinath', name: 'Badrinath Sector', coords: [30.7433, 79.4938], zoom: 14 },
         { id: 'somnath', name: 'Somnath Sector', coords: [20.8880, 70.4010], zoom: 14 }
      ];

      setAiTriggerQuery("Initiate cinematic grid tour of all sacred hubs.");

      for (let i = 0; i < hubs.length; i++) {
         const hub = hubs[i];
         handleFlyTo(hub.coords, hub.zoom, hub.id);
         await new Promise(r => setTimeout(r, 6000));
         if (i === hubs.length - 1) {
            setAiTriggerQuery("Grid tour complete. All hubs synchronized.");
         }
      }
   };

   const handleOptimization = (val) => {
      setIsOptimizing(val);
      if (val) {
         setAiTriggerQuery("Project Amrit initiated. Analyzing grid pressure and redirecting sacred flow.");
      }
   };

   const handleFlyTo = React.useCallback((center, zoom, id, name) => {
      updateMapView({ center, zoom });
      if (id) {
         setActiveNodeId(id);
         setAiTriggerQuery(`Tactical briefing for Sector: ${name || id}. Status report requested.`);

         // Auto-switch sector if the target is a known Hub
         const hubs = ['tirupati', 'vijayawada', 'srisailam', 'simhachalam', 'annavaram', 'sabarimala', 'madurai_meenakshi', 'varanasi_kashi', 'puri_jagannath', 'kedarnath', 'badrinath', 'somnath'];
         if (hubs.includes(id)) {
            setActiveSector(id);
            setLiveData(null); // Force fresh telemetry fetch
            // Clear existing routes when switching primary hubs to avoid ghost routes
            setActiveRoute(null);
            setActiveRouteLabel(null);
         }
      }
      if (!isMapVisible) setIsMapVisible(true);
   }, [isMapVisible]);

   const handleDiscoveryRoute = useCallback((temple) => {
      if (!temple?.coords || !Array.isArray(temple.coords) || temple.coords.length !== 2) return;

      const templeCoords = [Number(temple.coords[0]), Number(temple.coords[1])];
      if (Number.isNaN(templeCoords[0]) || Number.isNaN(templeCoords[1])) return;

      const knownHubs = ['tirupati', 'vijayawada', 'srisailam', 'simhachalam', 'annavaram', 'sabarimala', 'madurai_meenakshi', 'varanasi_kashi', 'puri_jagannath', 'kedarnath', 'badrinath', 'somnath'];
      const targetSector = knownHubs.includes(temple.sector) ? temple.sector : (activeSector || 'tirupati');

      const handleRouteWithGeolocation = (userCoords) => {
         if (userCoords && Array.isArray(userCoords) && userCoords.length === 2) {
            setActiveRoute([userCoords, templeCoords]);
            setActiveRouteLabel(`Route from your location to ${temple.name}`);
         }

         if (!activeSector) {
            pendingFlyToRef.current = { center: templeCoords, zoom: 16 };
            setActiveSector(targetSector);
            setIsOverseer(false);
            setIsMapVisible(true);
         } else {
            handleFlyTo(templeCoords, 16, `discovery-${temple.id}`, temple.name);
         }

         setShowDiscovery(false);
      };

      if (navigator.geolocation) {
         navigator.geolocation.getCurrentPosition(
            (pos) => {
               const userCoords = [pos.coords.latitude, pos.coords.longitude];
               handleRouteWithGeolocation(userCoords);
            },
            () => {
               console.warn('Geolocation denied, routing without current location');
               handleRouteWithGeolocation(null);
            },
            {
               enableHighAccuracy: true,
               timeout: 5000,
               maximumAge: 60000
            }
         );
      } else {
         handleRouteWithGeolocation(null);
      }
   }, [activeSector, handleFlyTo]);

   const handleDiscoveryDetails = useCallback((temple) => {
      if (!temple) return;

      if (temple.coords && Array.isArray(temple.coords) && temple.coords.length === 2) {
         handleFlyTo(temple.coords, 16, `discovery-${temple.id}`, temple.name);
      }

      const sectorName = (activeSector || 'tirupati').replaceAll('_', ' ');
      setAiTriggerQuery(
         `Give a pilgrim briefing for ${temple.name} in ${sectorName}. Include deity, significance, timings (${temple.timing || 'N/A'}), best visit window, key rituals, and practical tips.`
      );
      setIsChatOpen(true);
      setShowDiscovery(false);
   }, [activeSector, handleFlyTo]);

   const handleVoiceCommand = React.useCallback(({ type, query, sector, temple, coords, zoom, name, canonical }) => {
      switch (type) {
         case 'RECENTER': {
            const center = activeSector === 'vijayawada' ? [16.5150, 80.6050] : [13.6833, 79.3474];
            handleFlyTo(center, 15, 'temple');
            break;
         }
         case 'QUERY_AI':
            setAiTriggerQuery(query);
            setIsChatOpen(true);
            break;
         case 'SWITCH_SECTOR': setActiveSector(sector); break;
         case 'OPEN_OVERSEER': setIsOverseer(true); break;
         case 'FLY_TO': {
            // Voice command said "show X on map" / "navigate to X" with a matched hub
            pendingFlyToRef.current = { center: coords, zoom: zoom || 15 };
            setActiveSector(sector || 'tirupati');
            setIsOverseer(false);
            break;
         }
         case 'FIND_TEMPLE': {
            // `temple` is pre-matched in VoiceController and passed here to avoid duplicate lookup
            const match = temple || null;
            // Activate a sector so the map becomes visible (match sector, or tirupati as fallback)
            setActiveSector(match?.sector || 'tirupati');
            setIsOverseer(false);
            if (match) {
               // Fly to temple after the activeSector useEffect resets the default map view
               const { coords, zoom } = match;
               setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', {
                     detail: { map_commands: [{ action: 'set_view', center: coords, zoom: zoom || 16 }] }
                  }));
               }, 350);
            }
            setAiTriggerQuery(
               match
                  ? `Sacred profile of ${match.name}:\n1. Location & GPS coordinates\n2. Full history & origin story\n3. Main deity & spiritual significance\n4. Daily timings & puja schedule\n5. How to reach (road / rail / air)\n6. Nearby sacred sites & attractions\n7. Key festivals & rituals\nFormat with clear headings for pilgrims.`
                  : `Find the temple described as: "${query}". Provide exact location, history, main deity, significance, daily timings, how to reach, and nearby attractions. Format with clear headings.`
            );
            setIsChatOpen(true);
            break;
         }
         default: break;
      }
   }, [handleFlyTo, activeSector]);

   const handleReportIncident = (type, locationStr) => {
      if (!activeSector) return;
      submitIncident(activeSector, type, locationStr, mapView.center);
      // Force a quick status refetch or trust the 30s polling
   };

   // Dev: simulate map command and open chat (visible only in DEV)
   const simulateMapCommand = () => {
      // Use the active sector's center coordinates — NOT always Tirupati
      const SECTOR_CENTERS = {
         tirupati: { center: [13.6833, 79.3474], id: 'temple', label: 'Tirupati Srivari Temple' },
         vijayawada: { center: [16.5150, 80.6050], id: 'vijayawada', label: 'Vijayawada Durga Temple' },
         srisailam: { center: [16.0740, 78.8680], id: 'srisailam', label: 'Srisailam Mallikarjuna' },
         simhachalam: { center: [17.7665, 83.2505], id: 'simhachalam', label: 'Simhachalam Varaha Temple' },
         annavaram: { center: [17.2810, 82.3960], id: 'annavaram', label: 'Annavaram Satyanarayana' },
         sabarimala: { center: [9.4346, 77.0814], id: 'sabarimala', label: 'Sabarimala Ayyappa' },
         madurai_meenakshi: { center: [9.9195, 78.1193], id: 'madurai', label: 'Meenakshi Amman Temple' },
         varanasi_kashi: { center: [25.3109, 83.0107], id: 'varanasi', label: 'Kashi Vishwanath Temple' },
         puri_jagannath: { center: [19.8049, 85.8179], id: 'puri', label: 'Jagannath Temple' },
         kedarnath: { center: [30.7352, 79.0669], id: 'kedarnath', label: 'Kedarnath Temple' },
         badrinath: { center: [30.7433, 79.4938], id: 'badrinath', label: 'Badrinath Temple' },
         somnath: { center: [20.8880, 70.4010], id: 'somnath', label: 'Somnath Jyotirlinga' }
      };
      const s = SECTOR_CENTERS[activeSector] || SECTOR_CENTERS.tirupati;
      const detail = {
         map_commands: [
            { action: 'set_view', center: s.center, zoom: 16, id: s.id, label: s.label },
         ]
      };
      try { window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail })); } catch (e) { }
      try { window.dispatchEvent(new CustomEvent('darshan:ask-map', { detail: `Chennai to ${s.label}` })); } catch (e) { }
      setAiTriggerQuery(`Chennai to ${s.label}`);
      setIsChatOpen(true);
      console.log('Dev simulateMapCommand fired', detail);
   };

   const combinedCrowdData = liveData ? [
      ...(liveData.crowd_intelligence || []),
      liveData.footpath_status
   ].filter(Boolean) : [];

   const handleBackNavigation = useCallback(() => {
      if (activeAiFeature) return setActiveAiFeature(null);
      if (isAiToolkitOpen) return setIsAiToolkitOpen(false);
      if (showGlobalTelemetry) return setShowGlobalTelemetry(false);
      if (showEmergency) return setShowEmergency(false);
      if (showLogs) return setShowLogs(false);
      if (showCommunity) return setShowCommunity(false);
      if (showTracker) return setShowTracker(false);
      if (showDiscovery) return setShowDiscovery(false);
      if (showPassport) return setShowPassport(false);
      if (showForecaster) return setShowForecaster(false);
      if (showPlanner) return setShowPlanner(false);
      if (showGuide) return setShowGuide(false);
      if (showLostFound) return setShowLostFound(false);
      if (isVisionActive) return setIsVisionActive(false);
      if (isChatOpen) return setIsChatOpen(false);
      if (isOverseer) return setIsOverseer(false);
      if (activeSector) return setActiveSector(null);
   }, [activeAiFeature, isAiToolkitOpen, showGlobalTelemetry, showEmergency, showLogs, showCommunity, showTracker, showDiscovery, showPassport, showForecaster, showPlanner, showGuide, showLostFound, isVisionActive, isChatOpen, isOverseer, activeSector]);

   const handleHomeNavigation = useCallback(() => {
      setActiveAiFeature(null);
      setIsAiToolkitOpen(false);
      setShowGlobalTelemetry(false);
      setShowEmergency(false);
      setShowLogs(false);
      setShowCommunity(false);
      setShowTracker(false);
      setShowDiscovery(false);
      setShowPassport(false);
      setShowForecaster(false);
      setShowPlanner(false);
      setShowGuide(false);
      setShowLostFound(false);
      setIsVisionActive(false);
      setIsChatOpen(false);
      setIsOverseer(false);
      setActiveSector(null);
   }, []);

   return (
      <ErrorBoundary>
         <Suspense fallback={
            <div className="h-screen w-screen bg-[#f8fafc] flex items-center justify-center">
               <div className="flex flex-col items-center">
                  <Shield className="w-16 h-16 text-slate-400 animate-spin" />
                  <h1 className="mt-6 text-2xl font-black text-slate-800 tracking-tighter uppercase">Sentinel Shard</h1>
               </div>
            </div>
         }>
            <div className={`flex h-screen w-screen overflow-hidden relative font-sans transition-colors duration-700 ${!activeSector ? 'bg-slate-50 text-slate-900' : 'bg-white text-slate-900'}`}>

               {/* Background Neural Layer (Global) */}
               <div className={`absolute inset-0 z-0 transition-opacity duration-1000 pointer-events-none ${!activeSector ? 'opacity-0' : 'opacity-40'}`}>
                  <img src="/temple_bg.png" className="w-full h-full object-cover blur-2xl scale-110" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-slate-50/90" />
               </div>


               <Suspense fallback={<div />}>
                  <VoiceController onCommand={handleVoiceCommand} />
               </Suspense>

               {showPassport && (
                  <Suspense fallback={<div />}>
                     <PilgrimPassport onClose={() => setShowPassport(false)} />
                  </Suspense>
               )}

               {showPlanner && (
                  <Suspense fallback={<div />}>
                     <PilgrimPlanner sector={activeSector || 'tirupati'} isOpen={showPlanner} onClose={() => setShowPlanner(false)} />
                  </Suspense>
               )}

               {showForecaster && (
                  <Suspense fallback={<div />}>
                     <DarshanForecaster sector={activeSector || 'tirupati'} isOpen={showForecaster} onClose={() => setShowForecaster(false)} />
                  </Suspense>
               )}

               {showEmergency && (
                  <Suspense fallback={<div />}>
                     <EmergencyReporter sector={activeSector || 'tirupati'} isOpen={showEmergency} onClose={() => setShowEmergency(false)} />
                  </Suspense>
               )}

               {showLogs && (
                  <Suspense fallback={<div />}>
                     <RitualLogs sector={activeSector || 'tirupati'} isOpen={showLogs} onClose={() => setShowLogs(false)} />
                  </Suspense>
               )}

               {showCommunity && (
                  <Suspense fallback={<div />}>
                     <DevoteeCommunity sector={activeSector || 'global'} isOpen={showCommunity} onClose={() => setShowCommunity(false)} />
                  </Suspense>
               )}

               {showTracker && (
                  <Suspense fallback={<div />}>
                     <SpiritualTracker isOpen={showTracker} onClose={() => setShowTracker(false)} />
                  </Suspense>
               )}

               {showDiscovery && (
                  <Suspense fallback={<div />}>
                     <TempleDiscovery
                        sector={activeSector || 'tirupati'}
                        isOpen={showDiscovery}
                        onClose={() => setShowDiscovery(false)}
                        onGetRoute={handleDiscoveryRoute}
                        onShowDetails={handleDiscoveryDetails}
                     />
                  </Suspense>
               )}

               {showGuide && (
                  <Suspense fallback={<div />}>
                     <PilgrimGuide open={showGuide} onClose={() => setShowGuide(false)} />
                  </Suspense>
               )}

               {showLostFound && (
                  <Suspense fallback={<div />}>
                     <LostAndFound isOpen={showLostFound} onClose={() => setShowLostFound(false)} />
                  </Suspense>
               )}

               <MissionNotifications />

               {isVisionActive && (
                  <Suspense fallback={<div />}>
                     <GeoVisionScanner
                        onClose={() => setIsVisionActive(false)}
                        onDensityUpdate={setVisionDensity}
                     />
                  </Suspense>
               )}

               {/* MAIN VIEW ROUTER */}
               {isOverseer ? (
                  <Suspense fallback={<GridLoader />}>
                     <UnifiedDashboard
                        onClose={() => setIsOverseer(false)}
                        onDeploySector={(s) => {
                           setActiveSector(s);
                           setLiveData(null);
                           setIsOverseer(false);
                        }}
                     />
                  </Suspense>
               ) : !activeSector ? (
                  <Suspense fallback={<GridLoader />}>
                     <LandingPage
                        onSelectSector={setActiveSector}
                        onOpenOverseer={() => setIsOverseer(true)}
                        onOpenGeoVision={() => setIsVisionActive(true)}
                        onOpenGuide={() => setShowGuide(true)}
                        onFlyTo={(center, zoom, id, name) => {
                           // Derive parent sector for sub-locations (e.g. pac5 → tirupati)
                           const knownHubs = ['tirupati', 'vijayawada', 'srisailam', 'simhachalam', 'annavaram', 'sabarimala', 'madurai_meenakshi', 'varanasi_kashi', 'puri_jagannath', 'kedarnath', 'badrinath', 'somnath'];
                           const sector = knownHubs.includes(id) ? id : 'tirupati';
                           pendingFlyToRef.current = { center, zoom };
                           setActiveSector(sector);
                           handleFlyTo(center, zoom, id, name);
                        }}
                     />
                  </Suspense>
               ) : (
                  <>
                     {/* TICKER HUD (Tactical Hub Only) */}
                     <div className="absolute bottom-0 inset-x-0 h-10 bg-white/90 text-slate-900 z-[4000] flex items-center overflow-hidden border-t border-slate-200 shadow-2xl backdrop-blur-xl">
                        <div className="animate-marquee whitespace-nowrap text-[9px] font-black uppercase tracking-[0.2em] flex gap-12 items-center px-10">
                           <span className="flex items-center gap-2 text-yellow-600"><Shield size={12} /> UNIVERSAL GRID SYNC: 12 HUBS ACTIVE</span>
                           <span className="flex items-center gap-2">TIRUPATI: {globalGrid?.sectors?.tirupati?.darshan_metrics?.free_waiting?.value || '24'}H WAIT</span>
                           <span className="flex items-center gap-2 text-emerald-600">VIJAYAWADA: OPTIMAL FLOW</span>
                           <span className="flex items-center gap-2">SRISAILAM: GATE ACTIVE</span>
                           <span className="text-slate-400">â€¢ MISSION SECURE â€¢ {new Date().toLocaleTimeString()} â€¢</span>
                           <span onClick={() => setActiveSector(null)} className="cursor-pointer hover:text-red-500 underline decoration-dotted">EXIT MISSION</span>
                        </div>
                     </div>

                     {/* MAIN HUD (Tactical Hub Only) */}
                     <div className="absolute left-[100px] right-0 top-0 p-6 pointer-events-none z-[4000] flex justify-between items-start">
                        <div className="bg-white/80 backdrop-blur-3xl p-6 px-10 pointer-events-auto border border-slate-200 shadow-xl rounded-[2.5rem]">
                           <div className="flex items-center gap-6 mb-3">
                              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center shadow-sm">
                                 <Sun size={24} className="text-yellow-600 animate-spin-slow" />
                              </div>
                              <div className="flex flex-col">
                                 <div className="text-[10px] font-black text-yellow-700 uppercase tracking-[0.4em] mb-1">Sector Hub Sync</div>
                                 <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase leading-none font-outfit">
                                    {liveData?.title || 'Syncing...'}
                                 </h1>
                              </div>
                              {import.meta.env.DEV && (
                                 <button
                                    onClick={simulateMapCommand}
                                    title="Dev: simulate map_commands"
                                    className="fixed right-6 top-24 z-[40010] bg-indigo-600 text-white px-3 py-2 rounded-full shadow-lg hover:scale-105 active:scale-95"
                                 >Simulate Map</button>
                              )}
                           </div>
                        </div>

                        {/* CROWD MOOD METRICS HIDDEN */}
                     </div>

                     {/* SIDEBAR REPLACED BY NAVDOCK */}

                     {showIntelligence && (
                        <Suspense fallback={<div />}>
                           <SectorIntelligence
                              existingData={liveData}
                              onLocatePlace={handleFlyTo}
                              showGhatTraffic={showGhatTraffic}
                              setGhatTraffic={setShowGhatTraffic}
                              showPACMarkers={showPACMarkers}
                              setPACMarkers={setShowPACMarkers}
                              showCrowdMarkers={showCrowdMarkers}
                              setCrowdMarkers={setShowCrowdMarkers}
                              showGoogleTraffic={showGoogleTraffic}
                              setGoogleTraffic={setShowGoogleTraffic}
                              showEvacuationRoutes={showEvacuationRoutes}
                              setEvacuationRoutes={setShowEvacuationRoutes}
                              showWeather={showWeather}
                              setWeather={setShowWeather}
                              showTransit={showTransit}
                              setTransit={setShowTransit}
                              onGridTour={handleGridTour}
                              isOptimizing={isOptimizing}
                              setIsOptimizing={handleOptimization}
                              nextSyncIn={nextSyncIn}
                              lastSync={lastSyncTime}
                              sector={activeSector}
                              transitFleet={transitFleet}
                              isVisionActive={isVisionActive}
                              setIsVisionActive={setIsVisionActive}
                              visionDensity={visionDensity}
                              onReportIncident={handleReportIncident}
                              globalGrid={globalGrid}
                              onRefresh={() => {
                                 const syncData = async () => {
                                    try {
                                       const data = await fetchRealTimeStatus(activeSector, isOptimizing, true);
                                       setLiveData(data);
                                       setLastSyncTime(new Date().toLocaleTimeString());
                                       setNextSyncIn(10);
                                    } catch (e) { console.error("Manual Sync Failure:", e); }
                                 };
                                 syncData();
                              }}
                           />
                        </Suspense>
                     )}

                     {isMapVisible && (
                        <div className="flex-1 h-screen relative">
                           <Suspense fallback={<GridLoader />}>
                              <GisMap
                                 mapView={mapView}
                                 activeNodeId={activeNodeId}
                                 crowdData={liveData?.crowd_intelligence}
                                 trafficData={liveData?.traffic_intelligence}
                                 lockerData={liveData?.pac_lockers}
                                 advisoryData={liveData?.ai_insights}
                                 darshanData={liveData?.darshan}
                                 showGhatTraffic={showGhatTraffic}
                                 showPACMarkers={showPACMarkers}
                                 showCrowdMarkers={showCrowdMarkers}
                                 showGoogleTraffic={showGoogleTraffic}
                                 showEvacuationRoutes={showEvacuationRoutes}
                                 showWeather={showWeather}
                                 showTransit={showTransit}
                                 isOptimizing={isOptimizing}
                                 activeRoute={activeRoute}
                                 activeRouteLabel={activeRouteLabel}
                                 transitFleet={transitFleet}
                                 sector={activeSector}
                                 existingData={liveData}
                                 crowdMoodData={crowdIntelligence}
                                 onAskMapContext={(query) => {
                                    setAiTriggerQuery(query);
                                    setIsChatOpen(true);
                                 }}
                              />
                           </Suspense>
                        </div>
                     )}
                  </>
               )}

               {(isOverseer || !!activeSector) && (
                  <div className="fixed left-4 top-20 z-[45000] flex items-center gap-2">
                     <button
                        onClick={handleBackNavigation}
                        className="flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-xl border border-slate-200 px-3 py-2 shadow-lg hover:bg-slate-50 transition-all"
                        title="Back"
                     >
                        <ArrowLeft size={16} className="text-slate-700" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">Back</span>
                     </button>

                     <button
                        onClick={handleHomeNavigation}
                        className="flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-xl border border-slate-200 px-3 py-2 shadow-lg hover:bg-slate-50 transition-all"
                        title="Home"
                     >
                        <Home size={16} className="text-slate-700" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">Home</span>
                     </button>

                     <button
                        onClick={() => setShowGuide(true)}
                        className="flex items-center gap-2 rounded-xl bg-indigo-50/95 backdrop-blur-xl border border-indigo-200 px-3 py-2 shadow-lg hover:bg-indigo-100 transition-all"
                        title="Pilgrim Guide"
                     >
                        <HelpCircle size={16} className="text-indigo-700" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700">Pilgrim Guide</span>
                     </button>
                  </div>
               )}

               {/* GLOBAL MISSION ORACLE (TOGGLEABLE - PERSISTENT ON ALL PAGES) */}
               {isChatOpen && (
                  <div className="fixed right-8 bottom-12 z-[20000] w-[640px] md:w-[720px] max-w-[95vw] h-[calc(100vh-100px)] animate-fade-in pointer-events-auto">
                     <Suspense fallback={<div className="h-full w-full bg-slate-900/5 backdrop-blur-md rounded-3xl animate-pulse" />}>
                        <AiChatbot
                           onSendMessage={handleAiMessage}
                           onFlyTo={handleFlyTo}
                           triggerQuery={aiTriggerQuery}
                           onQueryProcessed={() => setAiTriggerQuery(null)}
                           sector={activeSector}
                           onClose={() => setIsChatOpen(false)}
                        />
                     </Suspense>
                  </div>
               )}

               <AnimatePresence>
                  {showGlobalTelemetry && (
                     <Suspense fallback={<div />}>
                        <GlobalHubTelemetry
                           isOpen={showGlobalTelemetry}
                           onClose={() => setShowGlobalTelemetry(false)}
                           allSectorsData={globalGrid?.sectors}
                        />
                     </Suspense>
                  )}
               </AnimatePresence>
         
               {/* SPIRITUAL AI TOOLKIT */}
               <Suspense fallback={<div />}>
                  <SpiritualAIToolkit 
                     isOpen={isAiToolkitOpen}
                     onClose={() => setIsAiToolkitOpen(false)}
                     onSelectFeature={(featureId) => {
                        setActiveAiFeature(featureId);
                        if (featureId === 'vision') setIsVisionActive(true);
                        if (featureId === 'forecaster') setShowForecaster(true);
                        if (featureId === 'planner') setShowPlanner(true);
                        if (featureId === 'bhog') setHubNameForAi('Tirupati Balaji Temple');
                        if (featureId === 'historian') setHubNameForAi('Tirupati Balaji Temple');
                     }}
                  />
               </Suspense>

               {/* DYNAMIC AI FEATURES FROM TOOLKIT */}
               <AnimatePresence>
                  {activeAiFeature === 'bhog' && (
                     <Suspense fallback={<div />}>
                        <AiBhogAdvisor 
                           open={true} 
                           onClose={() => setActiveAiFeature(null)} 
                           hubName={hubNameForAi} 
                        />
                     </Suspense>
                  )}
                  {activeAiFeature === 'historian' && (
                     <Suspense fallback={<div />}>
                        <AiTempleHistorian 
                           open={true} 
                           onClose={() => setActiveAiFeature(null)} 
                           hubName={hubNameForAi} 
                        />
                     </Suspense>
                  )}
               </AnimatePresence>

         <PilgrimLiveFeed />

         <NavDock 
            state={{
               showIntelligence, isMapVisible, showPlanner, showForecaster, showLogs, showGlobalTelemetry, showCommunity, showTracker, showDiscovery, showPassport, showLostFound, isChatOpen, showEmergency, isAiToolkitOpen, showGuide
            }}
            setters={{
               setShowIntelligence, setIsMapVisible, setShowPlanner, setShowForecaster, setShowLogs, setShowGlobalTelemetry, setShowCommunity, setShowTracker, setShowDiscovery, setShowPassport, setShowLostFound, setIsChatOpen, setShowEmergency, setActiveSector, setIsAiToolkitOpen, setShowGuide
            }}
         />
            </div>
         </Suspense>
      </ErrorBoundary>
   );
};

const GridLoader = () => (
   <div className="flex flex-col items-center justify-center h-full w-full bg-slate-50/50 backdrop-blur-md">
      <div className="relative">
         <Cpu className="w-12 h-12 text-indigo-600 animate-pulse" />
         <div className="absolute inset-0 bg-indigo-500/20 blur-xl animate-ping rounded-full" />
      </div>
      <span className="mt-4 text-xs font-black tracking-[0.4em] text-slate-500 uppercase">Synchronizing Neural Grid...</span>
   </div>
);

const SidebarBtn = ({ active, icon, label, onClick }) => (
   <div onClick={onClick} className={`flex flex-col items-center gap-2 cursor-pointer transition-all hover:scale-110 group ${active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
      <div className={`p-4 rounded-2xl transition-all border ${active ? 'bg-indigo-600 shadow-[0_10px_30px_rgba(79,70,229,0.2)] border-indigo-500 text-white' : 'bg-white border-slate-100 shadow-sm'}`}>
         {icon}
      </div>
      <span className="text-[9px] font-black uppercase tracking-widest text-center opacity-60 group-hover:opacity-100">{label}</span>
   </div>
);

export default App;
