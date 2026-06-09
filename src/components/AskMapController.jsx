import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useMapEvents, useMap } from 'react-leaflet';
import { Mic, MicOff, Search, Sparkles, Bot, Globe, Package } from 'lucide-react';
import { getNodeQueuePressure, getNodeWaitEstimate } from '../services/predictionService';

// Custom multi-lingual NLP route parser for pilgrim inputs
const parseSmartRouteQuery = (queryText, sectorNodes, userPos) => {
    if (!sectorNodes || sectorNodes.length === 0) return null;
    
    // Normalize query text: strip punctuation and lowercase
    const text = queryText.toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    // Helper to search nodes by keywords/aliases
    const findNodeByAlias = (str) => {
        if (!str) return null;
        const cleanStr = str.trim();
        if (cleanStr.length === 0) return null;

        for (const node of sectorNodes) {
            const name = node.name.toLowerCase();
            const id = node.id.toLowerCase();
            // Direct matching
            if (cleanStr === name || cleanStr === id || name.includes(cleanStr) || cleanStr.includes(name)) {
                return node;
            }

            // Custom dictionary matching for Indian pilgrim landmarks
            const dictionary = {
                'pac1': ['pac-1', 'pac 1', 'srinivasam', 'srinivasam complex', 'shrinivasam'],
                'pac2': ['pac-2', 'pac 2', 'vishnu nivasam', 'vishnu complex'],
                'pac3': ['pac-3', 'pac 3', 'alipiri pac', 'alipiri complex'],
                'pac4': ['pac-4', 'pac 4', 'madhavan', 'madhavan complex'],
                'pac5': ['pac-5', 'pac 5', 'venkatadri', 'venkatadri complex'],
                'temple': ['srivari', 'venkateswara', 'main temple', 'temple', 'mandir', 'ayyappa', 'mallikarjuna', 'kanaka durga', 'narasimha', 'kashi', 'vishwanath', 'jagannath', 'puri', 'kedarnath', 'badrinath', 'somnath', 'swamy', 'sannidhanam', 'holy steps', 'gopuram'],
                'vqc': ['vqc', 'vqc complex', 'queue', 'queue complex', 'compartments', 'waiting hall'],
                'alipiri': ['alipiri', 'alipiri gate', 'toll gate', 'main gate', 'footpath'],
                'cloak_room': ['cloak room', 'locker', 'lockers', 'luggage', 'bags', 'baggage'],
                'toilet': ['toilet', 'washroom', 'restroom', 'bathroom', 'toilets'],
                'medical': ['medical', 'hospital', 'first aid', 'doctor', 'clinic', 'emergency', 'sos'],
                'station': ['station', 'railway', 'train'],
                'bus_stand': ['bus stand', 'bus', 'depot', 'bus complex'],
                'priority_counter': ['senior', 'senior citizen', 'priority counter', 'senior entry', 'disabled', 'handicapped']
            };

            const key = node.id.toLowerCase();
            const val = dictionary[key];
            if (val) {
                for (const alias of val) {
                    if (cleanStr.includes(alias) || alias.includes(cleanStr)) {
                        return node;
                    }
                }
            }
        }
        return null;
    };

    // 1. Regex search for "From X to Y", "X to Y", "X nundi Y", "X se Y"
    const routeRegexes = [
        // English: from X to Y
        /from\s+(.+?)\s+to\s+(.+)/i,
        // Hindi: X se Y (tak/ko)
        /(.+?)\s+se\s+(.+?)(?:\s+tak|\s+ko)?$/i,
        // Telugu: X నుండి Y or X nundi Y
        /(.+?)\s+(?:nundi|nundhi|నుండి)\s+(.+)/i,
        // Simple X to Y
        /(.+?)\s+to\s+(.+)/i
    ];

    for (const regex of routeRegexes) {
        const match = text.match(regex);
        if (match) {
            const optOrigin = match[1].trim();
            const optDest = match[2].trim();
            
            const originNode = findNodeByAlias(optOrigin);
            const destNode = findNodeByAlias(optDest);

            if (originNode && destNode) {
                return { origin: originNode, destination: destNode };
            }
        }
    }

    // 2. Nearest/Closest feature (e.g., "closest locker from main gate")
    const closestRegexes = [
        /(?:closest|nearest|find|where is)\s+(locker|toilet|medical|hospital|first aid|temple|station)\s+(?:from|near|at)\s+(.+)/i,
        /(?:nundi|se)\s+(.+?)\s+(?:closest|nearest|deggara|paas)\s+(locker|toilet|medical|hospital|first aid|temple|station)/i
    ];

    for (const regex of closestRegexes) {
        const match = text.match(regex);
        if (match) {
            let typeKeyword = '';
            let originKeyword = '';
            if (regex.source.startsWith("(?:closest")) {
                typeKeyword = match[1].trim();
                originKeyword = match[2].trim();
            } else {
                originKeyword = match[1].trim();
                typeKeyword = match[2].trim();
            }

            const originNode = findNodeByAlias(originKeyword);
            if (originNode) {
                // Map type keyword to canonical types
                let targetType = 'locker';
                if (typeKeyword.includes('toilet')) targetType = 'toilet';
                if (typeKeyword.includes('medical') || typeKeyword.includes('hospital') || typeKeyword.includes('first aid')) targetType = 'health';
                if (typeKeyword.includes('temple')) targetType = 'temple';
                if (typeKeyword.includes('station')) targetType = 'station';

                // Find most optimal of this type (combining distance and queue pressure)
                let minScore = Infinity;
                let closest = null;
                for (const n of sectorNodes) {
                    if (n.type === targetType && n.id !== originNode.id) {
                        const d = Math.pow(n.coords[0] - originNode.coords[0], 2) + Math.pow(n.coords[1] - originNode.coords[1], 2);
                        // Mock AI Queue Pressure metric (0.0 to 1.0) based on node id hash for stable simulation
                        const hash = n.id.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0);
                        const queuePressure = Math.abs(hash % 100) / 100.0;
                        // Score formula: Distance (normalized roughly) + Queue Penalty (makes crowded facilities less appealing)
                        const score = d + (queuePressure * 0.0005); 

                        if (score < minScore) {
                            minScore = score;
                            closest = n;
                        }
                    }
                }
                if (closest) {
                    return { origin: originNode, destination: closest };
                }
            }
        }
    }

    // 3. Fallback: single destination check with userLocation as origin
    const singleRegexes = [
        /(?:go to|navigate to|route to|way to|directions to|find|where is)\s+(.+)/i,
        /(.+?)\s+(?:kaise jaye|kahan hai|direction|elago|vellali)/i
    ];

    for (const regex of singleRegexes) {
        const match = text.match(regex);
        if (match) {
            const keyword = match[1].trim();
            const destNode = findNodeByAlias(keyword);
            if (destNode) {
                const origin = userPos ? { name: "Your Position", coords: userPos } : null;
                return { origin, destination: destNode };
            }
        }
    }

    return null;
};

const FACILITY_NODES = [
    { id: 'main_queue_darshan', label: 'Darshan Queue', icon: '🕉️' },
    { id: 'cloak_room_a',      label: 'Lockers',        icon: '🔐' },
    { id: 'toilet_block_b',   label: 'Toilets',         icon: '🚻' },
    { id: 'prasadam_counter', label: 'Prasadam',        icon: '🙏' },
    { id: 'medical_center_1', label: 'Medical',         icon: '🏥' },
];

const STATUS_COLOR = {
    LOW:      'text-emerald-600 bg-emerald-50 border-emerald-200',
    MODERATE: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    HIGH:     'text-orange-600 bg-orange-50 border-orange-200',
    CRITICAL: 'text-red-600 bg-red-50 border-red-200 animate-pulse',
};

const AskMapController = ({ onAskMapContext, sector, nodes = [], userLocation = null, onSmartNavigate, portalTarget }) => {
    const map = useMap();
    const [isListening, setIsListening] = useState(false);
    const [hasSpeech, setHasSpeech] = useState(true);
    const [query, setQuery] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const [voiceLang, setVoiceLang] = useState('en-IN'); // Cycle en-IN, hi-IN, te-IN, ta-IN, kn-IN
    const recognitionRef = useRef(null);
    const [micHover, setMicHover] = useState(false);
    const [showQueuePanel, setShowQueuePanel] = useState(false);
    const [queueData, setQueueData] = useState([]);
    const [lastRefreshed, setLastRefreshed] = useState(null);

    // Initialize queue data on mount and refresh every 60s
    useEffect(() => {
        const refreshQueue = () => {
            setQueueData(
                FACILITY_NODES.map(f => {
                    const est = getNodeWaitEstimate(f.id);
                    return { ...f, facilityName: f.label, waitLabel: est.label_wait, status: est.status, mins: est.mins };
                })
            );
            setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        };
        refreshQueue();
        const interval = setInterval(refreshQueue, 60000);
        return () => clearInterval(interval);
    }, []);

    // Voice initialization
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setHasSpeech(false);
            return;
        }
        setHasSpeech(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = voiceLang;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => {
            setIsListening(false);
        };
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setQuery(transcript);
            submitQuery(transcript);
        };
        
        recognition.onerror = () => {
            setIsListening(false);
        };
        recognitionRef.current = recognition;
    }, [voiceLang]);

    // Command listener
    useEffect(() => {
        const handleVoiceCommand = (e) => {
            if (e.detail && e.detail.query) {
                setQuery(e.detail.query);
                submitQuery(e.detail.query);
            }
        };
        window.addEventListener('darshan:voice-query', handleVoiceCommand);
        return () => window.removeEventListener('darshan:voice-query', handleVoiceCommand);
    }, [nodes, userLocation]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setQuery('');
            setIsExpanded(true);
            try { recognitionRef.current?.start(); } catch (e) {}
        }
    };

    const cycleLanguage = (e) => {
        e.stopPropagation();
        const langs = ['en-IN', 'hi-IN', 'te-IN', 'ta-IN', 'kn-IN'];
        const nextIdx = (langs.indexOf(voiceLang) + 1) % langs.length;
        setVoiceLang(langs[nextIdx]);
    };

    const submitQuery = (qToSubmit) => {
        const finalQuery = qToSubmit || query;
        if (!finalQuery.trim()) return;

        // Try to parse dynamic route command
        const routeResult = parseSmartRouteQuery(finalQuery, nodes, userLocation);
        if (routeResult && onSmartNavigate) {
            onSmartNavigate(routeResult.origin, routeResult.destination);
            setQuery('');
            setIsExpanded(false);
            return;
        }
        
        const center = map.getCenter();
        const payload = `[ASK_MAP: lat=${center.lat.toFixed(4)}, lng=${center.lng.toFixed(4)}] ${finalQuery}`;
        
        if (onAskMapContext) {
            onAskMapContext(payload);
        }
        try {
            if (typeof window !== 'undefined' && window.dispatchEvent) {
                window.dispatchEvent(new CustomEvent('darshan:ask-map', { detail: { payload, sector, query: finalQuery } }));
            }
        } catch (e) {}
        
        setQuery('');
        setIsExpanded(false);
    };

    const handleFacilityClick = (facilityId) => {
        let targetTypes = [];
        let searchKeywords = [];
        let fallbackQuery = '';

        if (facilityId === 'main_queue_darshan') {
            targetTypes = ['queue', 'temple'];
            searchKeywords = ['queue', 'temple', 'vqc', 'darshan'];
            fallbackQuery = 'Show me the current status of the main Darshan Queue and wait times.';
        } else if (facilityId === 'cloak_room_a') {
            targetTypes = ['locker', 'pac'];
            searchKeywords = ['locker', 'cloak', 'pac', 'luggage'];
            fallbackQuery = 'Where are the nearest lockers or cloak rooms available?';
        } else if (facilityId === 'toilet_block_b') {
            targetTypes = ['toilet'];
            searchKeywords = ['toilet', 'washroom', 'restroom'];
            fallbackQuery = 'Where is the nearest toilet and how crowded is it?';
        } else if (facilityId === 'prasadam_counter') {
            targetTypes = ['service', 'waypoint', 'temple'];
            searchKeywords = ['prasadam', 'distribution', 'laddu'];
            fallbackQuery = 'Where is the nearest prasadam distribution point?';
        } else if (facilityId === 'medical_center_1') {
            targetTypes = ['health', 'medical'];
            searchKeywords = ['medical', 'hospital', 'health', 'first aid', 'clinic'];
            fallbackQuery = 'Where is the closest medical or first aid center?';
        }

        let matchedNode = null;
        if (nodes && Array.isArray(nodes)) {
            for (const node of nodes) {
                const nodeType = (node.type || '').toLowerCase();
                if (targetTypes.includes(nodeType)) {
                    matchedNode = node;
                    break;
                }
            }
            if (!matchedNode) {
                for (const node of nodes) {
                    const nodeName = (node.name || '').toLowerCase();
                    const nodeId = (node.id || '').toLowerCase();
                    if (searchKeywords.some(kw => nodeName.includes(kw) || nodeId.includes(kw))) {
                        matchedNode = node;
                        break;
                    }
                }
            }
        }

        if (matchedNode && matchedNode.coords) {
            try {
                window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', {
                    detail: {
                        map_commands: [
                            {
                                action: 'set_view',
                                id: matchedNode.id,
                                center: matchedNode.coords,
                                zoom: 16
                            }
                        ]
                    }
                }));
            } catch (err) {}
        }

        submitQuery(fallbackQuery);
    };

    // Build the overlay UI
    const overlayUI = (
        <div className="absolute top-56 right-6 z-[50000] pointer-events-auto flex flex-col items-end gap-3" style={{ zIndex: 50000 }}>
            <div className={`flex items-center gap-2 bg-white/90 backdrop-blur-2xl p-1.5 rounded-full shadow-2xl border border-slate-200 transition-all duration-500 ease-out ${isExpanded ? 'w-[360px]' : 'w-auto pr-4'} overflow-hidden relative group cursor-pointer`} onClick={() => !isExpanded && setIsExpanded(true)}>
                <button 
                    onClick={(e) => { e.stopPropagation(); console.debug('[UI] AskMap mic clicked, hasSpeech=', hasSpeech); toggleListening(); }}
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse shadow-lg' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg'}`}
                    title="Voice Input"
                >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                {hasSpeech && (
                    <button 
                        onClick={cycleLanguage}
                        title={`Speech Language: ${voiceLang === 'en-IN' ? 'English (India)' : voiceLang === 'hi-IN' ? 'Hindi (हिंदी)' : voiceLang === 'te-IN' ? 'Telugu (తెలుగు)' : voiceLang === 'ta-IN' ? 'Tamil (தமிழ்)' : 'Kannada (ಕನ್ನಡ)'}`}
                        className="flex-shrink-0 px-2 py-1 rounded-full bg-slate-100/80 text-indigo-600 font-black text-[9px] hover:bg-indigo-100 flex items-center gap-1 transition-all border border-slate-200/50 cursor-pointer"
                    >
                        <Globe size={10} className="text-indigo-500 shrink-0" />
                        <span>{voiceLang === 'en-IN' ? 'EN' : voiceLang === 'hi-IN' ? 'हिंदी' : voiceLang === 'te-IN' ? 'తెలుగు' : voiceLang === 'ta-IN' ? 'தமிழ்' : 'ಕನ್ನಡ'}</span>
                    </button>
                )}

                {!isExpanded && (
                    <div className="flex items-center gap-1.5 ml-1 pr-1">
                        <Sparkles size={14} className="text-indigo-600 animate-pulse" />
                        <span className="text-[13px] font-black text-indigo-600 whitespace-nowrap">
                            Ask AI Map
                        </span>
                    </div>
                )}
                
                {isExpanded && (
                    <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Ask about places, weather, darshan..."
                        className="flex-1 bg-transparent text-[13px] font-bold text-slate-900 outline-none placeholder:text-slate-400 min-w-0"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') submitQuery();
                        }}
                        autoFocus
                    />
                )}

                {isExpanded && (
                    <button onClick={(e) => { e.stopPropagation(); submitQuery(); }} className="flex-shrink-0 bg-slate-100 text-indigo-600 p-2.5 hover:bg-indigo-600 hover:text-white rounded-full transition-all">
                        <Search size={18} />
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className="flex flex-wrap justify-end gap-2 max-w-[320px] animate-fade-in-up">
                    {[
                        { label: 'Weather', icon: '🌤️', query: 'What is the current weather here?' },
                        { label: 'Traffic', icon: '🚦', query: 'Show me the traffic status near me.' },
                        { label: 'Crowds', icon: '👥', query: 'Which areas are currently the least crowded?' },
                        { label: 'Medical', icon: '🏥', query: 'Where is the nearest first aid or hospital?' },
                        { label: 'Darshan', icon: '🕉️', query: 'What are the darshan timings?' },
                        { label: 'Tickets', icon: '🎫', query: 'How to book tickets for darshan?' },
                        { label: 'Lockers', icon: '🔐', query: 'Where are the nearest lockers?' },
                        { label: 'Prasadam', icon: '🙏', query: 'Where is the nearest prasadam distribution point?' },
                        { label: 'Lost & Found', icon: '🔍', query: 'I lost something. Open the recovery grid.' },
                        { label: 'Rooms', icon: '🏨', query: 'Show available accommodation info.' },
                        { label: 'EV Stations', icon: '⚡', query: 'Find the closest EV charging station.' }
                    ].map((pill, idx) => (
                        <button 
                            key={pill.label}
                            onClick={() => submitQuery(pill.query)}
                            className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm hover:bg-indigo-600 hover:text-white transition-all text-[10px] font-black text-slate-500 flex items-center gap-1.5 whitespace-nowrap"
                            style={{ animationDelay: `${idx * 50}ms` }}
                        >
                            <span>{pill.icon}</span>
                            <span>{pill.label}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Quick Actions Panel */}
            <div className="flex items-center gap-2 mt-1">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        try { window.dispatchEvent(new CustomEvent('darshan:open-advisor', { detail: { sector } })); } catch (err) {}
                    }}
                    className="bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm hover:bg-emerald-600 hover:text-white transition-all text-[12px] font-bold"
                    title="Open Darshan Advisor"
                >
                    Ask Advisor
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        try { window.dispatchEvent(new CustomEvent('darshan:open-booking', { detail: { sector } })); } catch (err) {}
                    }}
                    className="bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm hover:bg-indigo-600 hover:text-white transition-all text-[12px] font-bold"
                    title="Open Booking Helper"
                >
                    Booking
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        try { window.dispatchEvent(new CustomEvent('darshan:open-lost-found')); } catch (err) {}
                    }}
                    className="bg-white/90 px-3 py-2 rounded-full border border-slate-200 shadow-sm hover:bg-violet-600 hover:text-white transition-all text-[12px] font-bold flex items-center gap-1.5"
                    title="AI Lost & Found Recovery Grid"
                >
                    <Package size={12} /> Lost?
                </button>
            </div>

            {/* Live Queue Status Panel Toggle */}
            <div className="flex items-center gap-2 mt-1">
                <button
                    onClick={(e) => { e.stopPropagation(); setShowQueuePanel(v => !v); }}
                    className={`px-3 py-2 rounded-full border shadow-sm transition-all text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                        showQueuePanel
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white/90 text-indigo-600 border-slate-200 hover:bg-indigo-50'
                    }`}
                    title="Live Queue Status"
                >
                    <span className={`inline-block w-1.5 h-1.5 rounded-full animate-pulse ${
                        queueData.some(f => f.status === 'CRITICAL') ? 'bg-red-500' :
                        queueData.some(f => f.status === 'HIGH') ? 'bg-orange-400' : 'bg-emerald-400'
                    }`} />
                    Queue Live
                </button>
            </div>

            {/* Queue Status Dropdown Panel */}
            {showQueuePanel && (
                <div className="w-[272px] bg-white/97 backdrop-blur-2xl rounded-2xl border border-slate-200 shadow-[0_8px_40px_rgba(0,0,0,0.12)] overflow-hidden mt-1">
                    {/* Panel Header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-slate-900">
                        <div className="flex items-center gap-2">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[9px] font-black text-white uppercase tracking-[0.25em]">Live Facility Queue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {lastRefreshed && <span className="text-[8px] text-slate-400 font-bold">{lastRefreshed}</span>}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const refresh = () => {
                                        setQueueData(
                                            FACILITY_NODES.map(f => {
                                                const est = getNodeWaitEstimate(f.id);
                                                return { ...f, facilityName: f.label, waitLabel: est.label_wait, status: est.status, mins: est.mins };
                                            })
                                        );
                                        setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
                                    };
                                    refresh();
                                }}
                                className="text-slate-400 hover:text-white transition-colors text-[8px] font-black uppercase tracking-wider border border-slate-700 px-1.5 py-0.5 rounded-full hover:border-white"
                                title="Refresh now"
                            >↻ Sync</button>
                        </div>
                    </div>

                    {/* Facility Rows */}
                    <div className="p-3 flex flex-col gap-1.5">
                        {queueData.map(fac => {
                            const dotColor = {
                                LOW: 'bg-emerald-500',
                                MODERATE: 'bg-yellow-400',
                                HIGH: 'bg-orange-500',
                                CRITICAL: 'bg-red-500 animate-pulse',
                            }[fac.status] || 'bg-slate-300';

                            return (
                                <div 
                                    key={fac.id} 
                                    onClick={(e) => { e.stopPropagation(); handleFacilityClick(fac.id); }}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border cursor-pointer select-none transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] active:scale-[0.98] ${STATUS_COLOR[fac.status] || STATUS_COLOR.LOW}`}
                                    title={`Click to locate ${fac.facilityName} and view details`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                                        <span className="text-base leading-none">{fac.icon}</span>
                                        <span className="text-[10px] font-black">{fac.facilityName}</span>
                                    </span>
                                    <span className="text-[10px] font-black tabular-nums">{fac.waitLabel}</span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">AI Queue Pressure Model · Auto ↻ 60s</span>
                        <span className={`text-[8px] font-black uppercase tracking-wider ${
                            queueData.some(f => f.status === 'CRITICAL') ? 'text-red-600' :
                            queueData.some(f => f.status === 'HIGH') ? 'text-orange-500' : 'text-emerald-600'
                        }`}>
                            {queueData.some(f => f.status === 'CRITICAL') ? '⚠ CRITICAL' :
                             queueData.some(f => f.status === 'HIGH') ? '● HIGH LOAD' : '✓ NOMINAL'}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );

    // Portal the overlay outside MapContainer (which clips with overflow:hidden)
    // while the component itself stays inside MapContainer so useMap() works.
    if (portalTarget) {
        return createPortal(overlayUI, portalTarget);
    }

    // Fallback: render inline (may be clipped by Leaflet container)
    return overlayUI;
};

export default AskMapController;
