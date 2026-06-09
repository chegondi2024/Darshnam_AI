import React, { useState, useEffect, useRef } from 'react';
import {
  Activity, Sun, Eye, Zap,
  Award, TrendingUp, Calendar, ShoppingCart,
  TrendingDown,
  Trash2,
  BookOpen, Compass, Headphones, Box,
  CloudRain, Layers, BarChart, Heart,
  CheckCircle, Navigation, MapPin, Sparkles, User, UserCheck, PlayCircle, Mic, Bot, ChevronRight, Send, X, Terminal, Globe, ShieldCheck, LayoutGrid,
  ThumbsUp, ThumbsDown, Copy, Pin, Download, WifiOff, Volume2, MessageSquareText
} from 'lucide-react';
import { Pause, StopCircle } from 'lucide-react';
import { Upload } from 'lucide-react';

import { callAI, callAIStream, isExternalAvailable } from '../services/aiProvider';
import { decodePlus } from '../utils/pluscode';
import { correctNearest } from '../services/spellCorrector';
import { persistenceService } from '../services/persistenceService';
import { speakIndian, stopSpeech, initIndianVoices, detectLang, isVoiceAvailable } from '../services/indianVoiceService';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { SuprabhatamChatCard } from './SuprabhatamPlayer';

const QUICK_REPLIES = {
  tirupati: ['Wait time?', 'Locker status', 'Play Suprabhatam', 'Map PAC-5'],
  vijayawada: ['Current crowd', 'Play Sahasranamam', 'Temple History', 'Where is Prasad?'],
  varanasi_kashi: ['Ganga Aarti time', 'Nearest Ghat', 'Kashi history', 'Boat rides'],
  madurai_meenakshi: ['Gopuram history', 'Current queue', 'Play Audio', 'Prasadam']
};
const DEFAULT_QUICK_REPLIES = ['Show wait times', 'Temple History', 'Play Sacred Audio'];

const getPersistedAudioURL = async (hub) => {
  return new Promise((resolve) => {
    const request = indexedDB.open('DarshanSacredCache', 1);
    request.onsuccess = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('sacred_audio')) {
        resolve(null);
        return;
      }
      try {
        const tx = db.transaction(['sacred_audio'], 'readonly');
        const store = tx.objectStore('sacred_audio');
        const req = store.get(`custom_audio_${hub.toLowerCase()}`);
        req.onsuccess = () => {
          if (req.result) resolve(URL.createObjectURL(req.result));
          else resolve(null);
        };
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    };
    request.onerror = () => resolve(null);
  });
};

const getDefaultAudio = (hub) => {
  const hubLower = (hub || '').toLowerCase();
  if (hubLower.includes('vijayawada') || hubLower.includes('madurai')) return '/audio/Lalitha Sahasranamam.mp3';
  return '/audio/Venkateswara Suprabhatam.mp3';
};

const AiChatbot = ({ onSendMessage, onFlyTo, triggerQuery, onQueryProcessed, sector = 'home', onClose }) => {
  const [sectorIntelMap, setSectorIntelMap] = useState({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const [aiContext, setAiContext] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const intel = await fetch('/api/sectors/intel').then(res => res.json());
        setSectorIntelMap(intel);
        
        const context = await fetch('/api/ai-context').then(res => res.json());
        setAiContext(context);
        
        setIsDataLoaded(true);
      } catch (err) {
        console.error('[AI-CHAT] Data Load Failed:', err);
      }
    };
    loadData();
  }, []);

  const LANG_METADATA = {
    en: { label: 'EN', greeting: (name, mantra) => name && mantra ? `${name}. ${mantra}. I am your Darshan Assistant. Share your 📍 location for live temple guidance and wait-time updates!` : `I am your Darshan Assistant. Share your 📍 location for live temple guidance and wait-time updates!` },
    hi: { label: 'हिन्दी', greeting: (name, mantra) => name && mantra ? `${name}। ${mantra}। मैं आपका दर्शन सहायक हूँ। लाइव मंदिर मार्गदर्शन और प्रतीक्षा-समय अपडेट के लिए अपनी 📍 स्थिति साझा करें!` : `मैं आपका दर्शन सहायक हूँ। लाइव मंदिर मार्गदर्शन और प्रतीक्षा-समय अपडेट के लिए अपनी 📍 स्थिति साझा करें!` },
    te: { label: 'తెలుగు', greeting: (name, mantra) => name && mantra ? `${name}. ${mantra}. నేను మీ దర్శనం అసిస్టెంట్‌ని. ప్రత్యక్ష ఆలయ మార్గదర్శకత్వం మరియు వేచి ఉండే సమయ అప్‌డేట్ల కోసం మీ 📍 స్థానాన్ని షేర్ చేయండి!` : `నేను మీ దర్శనం అసిస్టెంట్‌ని. ప్రత్యక్ష ఆలయ మార్గదర్శకత్వం మరియు వేచి ఉండే సమయ అప్‌డేట్ల కోసం మీ 📍 స్థానాన్ని షేర్ చేయండి!` }
  };

  const TRANSLATIONS = {
    en: {
      darshan_title: 'Darshan Status',
      locker_label: 'Lockers',
      view_on_map: 'View on Map',
      darshan_unavailable: 'unavailable'
    },
    hi: {
      darshan_title: 'दर्शन स्थिति',
      locker_label: 'तिजोरी',
      view_on_map: 'मानचित्र पर देखें',
      darshan_unavailable: 'उपलब्ध नहीं'
    },
    te: {
      darshan_title: 'దర్శన స్థితి',
      locker_label: 'లాకర్లు',
      view_on_map: 'నకశాకు వీక్షించండి',
      darshan_unavailable: 'అందుబాటులో లేదు'
    }
  };

  // Hub-specific defaults used while sectorIntelMap is still loading from the API
  const HUB_DEFAULTS = {
    home:              { name: '',                                       mantra: '' },
    tirupati:          { name: 'Tirupati Srivari Temple',            mantra: 'Om Namo Venkatesaya' },
    vijayawada:        { name: 'Vijayawada Kanaka Durga Temple',     mantra: 'Om Aim Hreem Kleem Chamundaye Viche' },
    srisailam:         { name: 'Srisailam Mallikarjuna Temple',      mantra: 'Om Namah Shivaya' },
    simhachalam:       { name: 'Simhachalam Varaha Narasimha Temple',mantra: 'Om Namo Narayanaya' },
    annavaram:         { name: 'Annavaram Satyanarayana Temple',     mantra: 'Om Namo Bhagavate Vasudevaya' },
    sabarimala:        { name: 'Sabarimala Ayyappa Temple',          mantra: 'Swamiye Saranam Ayyappa' },
    madurai_meenakshi: { name: 'Meenakshi Amman Temple, Madurai',    mantra: 'Om Shri Meenakshi Namaha' },
    varanasi_kashi:    { name: 'Kashi Vishwanath Temple, Varanasi',  mantra: 'Om Namah Shivaya — Har Har Mahadev' },
    puri_jagannath:    { name: 'Puri Jagannath Temple',              mantra: 'Jai Jagannath' },
    kedarnath:         { name: 'Kedarnath Temple, Uttarakhand',      mantra: 'Om Namah Shivaya — Jai Kedarnath' },
    badrinath:         { name: 'Badrinath Temple, Uttarakhand',      mantra: 'Om Namo Narayanaya — Jai Badri Vishal' },
    somnath:           { name: 'Somnath Jyotirlinga Temple',         mantra: 'Om Namah Shivaya — Jai Somnath' },
  };
  const currentIntel = sectorIntelMap[sector] || HUB_DEFAULTS[sector] || HUB_DEFAULTS.home;
  const [selectedLang, setSelectedLang] = useState('en');

  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const [darshanMode, setDarshanMode] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'msg-' + Date.now(),
      role: 'bot',
      content: LANG_METADATA[selectedLang]?.greeting(currentIntel.name, currentIntel.mantra) || 'Welcome to Darshan Assistant.',
      timestamp: Date.now(),
      pinned: false,
      reaction: null,
      meta: { type: 'GREETING' }
    }
  ]);

  // Auto-fill missing message fields for incoming/loaded messages
  useEffect(() => {
    setMessages(prev => {
      let changed = false;
      const next = prev.map(m => {
        if (!m.id) {
          changed = true;
          return { ...m, id: 'msg-' + Math.random().toString(36).substr(2, 9), timestamp: m.timestamp || Date.now(), pinned: false, reaction: null };
        }
        return m;
      });
      return changed ? next : prev;
    });
  }, [messages]);

  // Handle Language Shift AND sector change — always refresh the greeting when the hub or language changes
  const prevLangRef = useRef(selectedLang);
  useEffect(() => {
    setMessages(prev => {
      // Only replace if it's still just the greeting (no real conversation started)
      if (prev.length === 1 && prev[0].meta?.type === 'GREETING') {
        return [{
          id: 'msg-' + Date.now(),
          role: 'bot',
          content: LANG_METADATA[selectedLang].greeting(currentIntel.name, currentIntel.mantra),
          timestamp: Date.now(),
          pinned: false,
          reaction: null,
          meta: { type: 'GREETING' }
        }];
      }
      return prev;
    });

    if (prevLangRef.current !== selectedLang && messages.length > 1) {
      setMessages(prev => [...prev, {
        id: 'msg-' + Date.now(),
        role: 'bot',
        content: `🌐 Language switched to **${LANG_METADATA[selectedLang].label}**`,
        timestamp: Date.now(),
        pinned: false,
        reaction: null,
      }]);
      if (autoSpeak) handleSpeak(`Language switched to ${LANG_METADATA[selectedLang].label}`);
    }
    prevLangRef.current = selectedLang;
  }, [selectedLang, sector, currentIntel.name, currentIntel.mantra]);

  const [isLoading, setIsLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [audioPrompt, setAudioPrompt] = useState(null); // { url, title }
  const scrollRef = useRef(null);
  const abortControllerRef = useRef(null);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSynced, setIsSynced] = useState(false);
  const [isSpeakingTelugu, setIsSpeakingTelugu] = useState(false);
  const [teluguVoice, setTeluguVoice] = useState(false);

  // ── Init Indian voices as soon as the browser loads them ──────────────────────
  useEffect(() => {
    if (window.speechSynthesis) {
      // Voices may already be loaded synchronously in some browsers
      initIndianVoices();
      setTeluguVoice(isVoiceAvailable('te-IN'));
      // Or loaded async via onvoiceschanged
      window.speechSynthesis.onvoiceschanged = () => {
        initIndianVoices();
        setTeluguVoice(isVoiceAvailable('te-IN'));
      };
    }
  }, []);
  // ───────────────────────────────────────────────────────────────────────

  const [hasSpeechSupport, setHasSpeechSupport] = useState(true);
  useEffect(() => {
    const ok = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    setHasSpeechSupport(ok);
    if (!ok) console.debug('[DIAG] SpeechRecognition not available in this browser');
  }, []);
  const [micHover, setMicHover] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    if (messages.length > 1) persistenceService.saveChatHistory(messages);
  }, [messages]);

  const handleUploadClick = () => {
    try { fileInputRef.current?.click(); } catch (e) { console.warn('Upload click failed', e); }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('name', file.name);
      const resp = await fetch('/api/audio/upload', { method: 'POST', body: form });
      const data = await resp.json();
      if (data && data.ok) {
        setMessages(prev => [...prev, { role: 'bot', content: `Uploaded ${data.filename} to local audio library.` }]);
        // Auto-play after upload
        const url = `/audio/${encodeURIComponent(data.filename)}`;
        try {
          const playEl = audioRef.current || new Audio();
          playEl.pause();
          playEl.src = url;
          playEl.volume = 1.0;
          attachAudioListeners(playEl);
          await playEl.play().catch(() => {});
          audioRef.current = playEl;
          setIsAudioPlaying(true);
          setIsAudioPaused(false);
        } catch (e) { /* ignore */ }
      } else {
        setMessages(prev => [...prev, { role: 'bot', content: `Audio upload failed.` }]);
      }
    } catch (err) {
      console.error('Upload failed', err);
      setMessages(prev => [...prev, { role: 'bot', content: `Upload failed: ${err.message || String(err)}` }]);
    } finally {
      // reset file input
      try { e.target.value = null; } catch (e) {}
    }
  };

  useEffect(() => {
    const syncHistory = async () => {
      const freshGreeting = {
        role: 'bot',
        content: LANG_METADATA['en'].greeting(currentIntel.name, currentIntel.mantra),
        meta: { type: 'GREETING' }
      };
      // Helper: strip any stored greeting messages so we never restore a stale hub greeting
      const stripGreetings = (msgs) => msgs.filter(
        m => !(m.role === 'bot' && (m.meta?.type === 'GREETING' || /I am your Darshan Assistant/i.test(m.content)))
      );

      const cloudHistory = await persistenceService.loadChatHistoryFromDb();
      if (cloudHistory?.length > 0) {
        const conversation = stripGreetings(cloudHistory);
        setMessages(conversation.length > 0 ? [freshGreeting, ...conversation] : [freshGreeting]);
        setIsSynced(true);
      } else {
        const local = persistenceService.loadChatHistory();
        if (local?.length > 0) {
          const conversation = stripGreetings(local);
          if (conversation.length > 0) setMessages([freshGreeting, ...conversation]);
          // if only a greeting was stored, keep the fresh initial state (don't overwrite)
        }
      }
    };
    syncHistory();
  }, [sector]);




  // Allow external "Clear chat history" UI (global pill/button) to trigger chat clear safely via data attribute.
  useEffect(() => {
    const onGlobalClick = (ev) => {
      try {
        let t = ev.target;
        while (t && t !== document.body) {
          if (t.getAttribute && t.getAttribute('data-action') === 'clear-chat') {
            handleClearHistory();
            return;
          }
          t = t.parentElement;
        }
      } catch (e) { /* ignore */ }
    };
    window.addEventListener('click', onGlobalClick);
    return () => window.removeEventListener('click', onGlobalClick);
  }, []);

  useEffect(() => {
    if (triggerQuery) {
      setInput(triggerQuery);
      const timer = setTimeout(() => {
        handleSubmitExternal(triggerQuery);
        onQueryProcessed();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [triggerQuery]);

  const [showFutureModules, setShowFutureModules] = useState(false);

  const FUTURE_AI_MODULES = [
    { name: 'Nearby Temple Routine', desc: 'Weekly spiritual discipline tracker.', icon: <Calendar size={18} />, color: 'bg-orange-500/10 text-orange-500' },
    { name: 'AI Daily Productivity', desc: 'Dharma-aligned task management.', icon: <CheckCircle size={18} />, color: 'bg-emerald-500/10 text-emerald-500' },
    { name: 'AI Smart Fill', desc: 'Voice-powered pilgrimage form assistant.', icon: <Sparkles size={18} />, color: 'bg-amber-500/10 text-amber-500' },
    { name: 'AI Darshan Assistant', desc: 'Proactive real-time help.', icon: <Bot size={18} />, color: 'bg-indigo-500/10 text-indigo-500' },
    { name: 'Smart Temple Navigation', desc: 'Indoor waypoint guidance.', icon: <Navigation size={18} />, color: 'bg-blue-500/10 text-blue-500' },
    { name: 'AI Virtual Darshan', desc: 'Interactive 360/AR views.', icon: <Eye size={18} />, color: 'bg-purple-500/10 text-purple-500' },
    { name: 'AI Audio Guide', desc: 'Multilingual GPS narration.', icon: <Headphones size={18} />, color: 'bg-amber-500/10 text-amber-500' },
    { name: 'Prasadam Prediction', desc: 'ML inventory optimization.', icon: <Box size={18} />, color: 'bg-rose-500/10 text-rose-500' }
  ];

  // ── UNIFIED INDIAN SPEAK — auto-detects language from text ────────────────
  const handleSpeak = (text) => {
    if (!text) return;
    speakIndian(text); // auto-detects en-IN / te-IN / hi-IN from script
  };

  // ── SOULFUL TELUGU FEMALE — for Sthala Purana & Sacred Memory ────────
  const handleSpeakTelugu = (text) => {
    if (!text) return;
    speakIndian(text, {
      lang: 'te-IN',
      onEnd:   () => setIsSpeakingTelugu(false),
      onError: () => setIsSpeakingTelugu(false),
    });
    setIsSpeakingTelugu(true);
  };
  // ───────────────────────────────────────────────────────────────────

  // Play a given audio URL (handles autoplay-block fallback)
  const playAudio = async (url, title) => {
    if (!url) return;
    try {
      const playEl = audioRef.current || new Audio();
      playEl.pause();
      playEl.src = url;
      playEl.volume = 1.0;
      audioRef.current = playEl;
      await playEl.play();
      setMessages(prev => [...prev, { role: 'bot', content: `Playing ${title || 'audio'}...` }]);
    } catch (err) {
      console.warn('[PlayAudio] playback blocked or failed', err);
      const fallbackMsg = title ? `Playing ${title}...` : 'Playing audio...';
      setMessages(prev => [...prev, { role: 'bot', content: `${fallbackMsg} (playback blocked — using speech fallback)` }]);
      try { handleSpeak(fallbackMsg); } catch (e) { console.warn('Speech fallback failed', e); }
    }
  };

  const handleSubmitExternal = async (query) => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    // Unlock/reuse audio element early so async work doesn't block playback due to autoplay policies
    try {
      if (!audioRef.current) audioRef.current = new Audio();
      audioRef.current.volume = 0;
      audioRef.current.play().catch(() => {});
    } catch (e) { /* ignore */ }
    const corrected = query.replace(/\[LANGUAGE:[^\]]+\]/i, '').trim();
    setMessages(prev => [...prev, { role: 'user', content: corrected }]);

    // QUICK LOCAL AUDIO PLAY BY NAME: if user says "play <name>", try local /audio list
    try {
      const playMatch = corrected.match(/^(?:play|listen to|listen|vinipinchu|వినిపించు)\s+(.+)/i);
      const nameOnly = !playMatch && corrected.length < 50 ? corrected : null;
      const searchTerm = playMatch ? playMatch[1].trim() : nameOnly;
      if (searchTerm) {
        const listResp = await fetch(`/api/audio/list?search=${encodeURIComponent(searchTerm)}`).then(r => r.json()).catch(() => null);
        if (listResp && listResp.ok && listResp.files && listResp.files.length > 0) {
          const file = listResp.files[0];
          const url = `/audio/${encodeURIComponent(file)}`;
          setMessages(prev => [...prev, { role: 'bot', content: `Playing ${file}...`, meta: { audioUrl: url, title: file } }]);
          setAudioPrompt({ url, title: file });
          const playEl = audioRef.current || new Audio();
          playEl.pause();
          playEl.src = url;
          playEl.volume = 1.0;
          attachAudioListeners(playEl);
          playEl.play().catch(err => {
            console.warn('[Chatbot Audio] Play failed:', err);
            setMessages(prev => [...prev, { role: 'bot', content: `Playback blocked for ${file}.` }]);
          });
          audioRef.current = playEl;
          setIsAudioPlaying(true);
          setIsAudioPaused(false);
          setIsLoading(false);
          setInput('');
          return;
        }
      }
    } catch (e) { console.warn('Local audio play check failed', e); }

      try {
      const langMatch = query.match(/\[LANGUAGE:[^\]]+\]/i);
      const finalQuery = langMatch ? `${corrected} ${langMatch[0]}` : corrected;
      let responseText = '';

      const cleanQuery = finalQuery.toLowerCase().replace(/\[language:[^\]]+\]/i, '').trim();

      if (!isOnline) {
        let cachedAns = "I'm currently offline and can't reach the Darshan Intelligence Grid. Please check your internet connection.";
        try {
          const cache = JSON.parse(localStorage.getItem('darshan_ai_cache') || '{}');
          if (cache[cleanQuery]) cachedAns = cache[cleanQuery] + "\n\n*(Cached response)*";
        } catch (e) {}
        setMessages(prev => [...prev, { role: 'bot', content: cachedAns }]);
        if (autoSpeak) handleSpeak(cachedAns);
        setIsLoading(false);
        setInput('');
        return;
      }

      // ── FAST MULTILINGUAL SECTOR/HUB SWITCH PRE-CHECK ──────────────────────
      // Matches Telugu, Hindi, transliterated, and English commands to open or focus on specific hubs/sectors
      // BEFORE hitting the slow server NLU, so map panning and sector switching is instant.
      const isSwitchOrFocusIntent = (
        /open|focus|go to|show|navigate|switch|map|fly to|locate/i.test(corrected) ||
        /ఓపెన్|చూపించు|తీసుకెళ్ళు|వెళ్ళు|మార్చు|మ్యాప్/i.test(corrected) ||
        /kholo|dikhao|le chalo|jao|badlo|map/i.test(corrected)
      );

      if (isSwitchOrFocusIntent) {
        const SECTOR_COORDS = {
          tirupati: { center: [13.6833, 79.3474], name: 'Tirupati Srivari Temple', canonical: 'tirupati', regex: /tirupati|tirumala|తిరుపతి|तिरुपति/i },
          pac5: { plus: 'M9H3+623', name: 'PAC-5 Hub', canonical: 'pac5', regex: /pac[- ]?5|pac5|pac five/i },
          vijayawada: { center: [16.5150, 80.6050], name: 'Vijayawada Durga Temple', canonical: 'vijayawada', regex: /vijayawada|kanaka durga|విజయవాడ|विजयवाड़ा/i },
          srisailam: { center: [16.0740, 78.8680], name: 'Srisailam Mallikarjuna', canonical: 'srisailam', regex: /srisailam|శ్రీశైలం|श्रीशैलम/i },
          simhachalam: { center: [17.7665, 83.2505], name: 'Simhachalam Varaha Temple', canonical: 'simhachalam', regex: /simhachalam|సింహాచలం|सिंहचलम/i },
          annavaram: { center: [17.2810, 82.3960], name: 'Annavaram Satyanarayana', canonical: 'annavaram', regex: /annavaram|అన్నవరం|अन्नवरम/i },
          sabarimala: { center: [9.4346, 77.0814], name: 'Sabarimala Ayyappa', canonical: 'sabarimala', regex: /sabarimala|శబరిమల|सबरीमाला/i },
          madurai: { center: [9.9195, 78.1193], name: 'Meenakshi Amman Temple', canonical: 'madurai_meenakshi', regex: /madurai|meenakshi|మధురై|मदुरै/i },
          varanasi: { center: [25.3109, 83.0107], name: 'Kashi Vishwanath Temple', canonical: 'varanasi_kashi', regex: /varanasi|kashi|vishwanath|వారణాసి|కాశీ|वाराणसी|काशी/i },
          puri: { center: [19.8049, 85.8179], name: 'Jagannath Temple', canonical: 'puri_jagannath', regex: /puri|jagannath|పూరి|जगन्नाथ/i },
          kedarnath: { center: [30.7352, 79.0669], name: 'Kedarnath Temple', canonical: 'kedarnath', regex: /kedarnath|కేదార్నాథ్|केदारनाथ/i },
          badrinath: { center: [30.7433, 79.4938], name: 'Badrinath Temple', canonical: 'badrinath', regex: /badrinath|బద్రీనాథ్|बद्रीनाथ/i },
          somnath: { center: [20.8880, 70.4010], name: 'Somnath Jyotirlinga', canonical: 'somnath', regex: /somnath|సోమనాథ్|सोमनाथ/i }
        };

        const matchedKey = Object.keys(SECTOR_COORDS).find(key => SECTOR_COORDS[key].regex.test(corrected));
        if (matchedKey) {
          const hub = SECTOR_COORDS[matchedKey];
          // Special-case small local places inside a sector (PAC-5) -> draw route
          const localPlaceRegex = /pac[- ]?5|pac5|pac five/i;
          const isLocalPlace = localPlaceRegex.test(corrected) || matchedKey === 'pac5';
          if (onFlyTo) {
            // If it's a local place (PAC-5) draw a route from current sector center to PAC-5
            if (isLocalPlace) {
              const dest = hub.center || [13.6870, 79.3450];
              const src = (currentIntel && currentIntel.coords) ? currentIntel.coords : (SECTOR_COORDS.tirupati && SECTOR_COORDS.tirupati.center) || [13.6833, 79.3474];
              // center map on destination and draw a route
              try {
                const detail = { map_commands: [ { action: 'draw_route', points: [ src, dest ], zoom: 17, label: `Route to ${hub.name || 'PAC-5'}` }, { action: 'set_view', center: dest, zoom: 17, label: hub.name || 'PAC-5' } ] };
                window.dispatchEvent(new CustomEvent('darshan:simulate-map-cmd', { detail }));
              } catch (e) { console.warn('Failed to dispatch map command', e); }
              // also call onFlyTo so parent updates sector/focus
              onFlyTo(dest, 17, hub.canonical || 'pac5', hub.name || 'PAC-5');
              const isTeluguQuery = /[\u0C00-\u0C7F]/.test(corrected);
              const isHindiQuery = /[\u0900-\u097F]/.test(corrected);
              let confirmMsg = `🗺️ Opening route to ${hub.name || 'PAC-5'} on the map.`;
              if (isTeluguQuery) confirmMsg = `🗺️ ${hub.name || 'PAC-5'} కు రూట్‌ను మ్యాప్లో ఓపెన్ చేస్తున్నాను.`;
              if (isHindiQuery) confirmMsg = `🗺️ मानचित्र पर ${hub.name || 'PAC-5'} के लिए मार्ग खोल रहा हूँ।`;
              setMessages(prev => [...prev, { role: 'bot', content: confirmMsg }]);
              try { handleSpeak(confirmMsg); } catch (e) { }
              setIsLoading(false);
              setInput('');
              return;
            }

            // default hub fly-to behavior
            onFlyTo(hub.center, 15, hub.canonical, hub.name);
            const isTeluguQuery = /[\u0C00-\u0C7F]/.test(corrected);
            const isHindiQuery = /[\u0900-\u097F]/.test(corrected);
            let confirmMsg = `🗺️ Navigating to ${hub.name} Hub and switching live telemetry grid focus.`;
            if (isTeluguQuery) confirmMsg = `🗺️ ${hub.name} హబ్‌కి నావిగేట్ చేస్తున్నాను మరియు లైవ్ టెలిమెట్రీ గ్రిడ్ ఫోకస్‌ను మారుస్తున్నాను.`;
            if (isHindiQuery) confirmMsg = `🗺️ ${hub.name} हब पर नेविगेट कर रहा हूं और लाइव टेलीमेट्री ग्रिड फोकस बदल रहा हूं।`;

            setMessages(prev => [...prev, { role: 'bot', content: confirmMsg }]);
            try { handleSpeak(confirmMsg); } catch (e) { }
            setIsLoading(false);
            setInput('');
            return;
          }
        }
      }

      // ── FAST MULTILINGUAL AUDIO PRE-CHECK ──────────────────────────────────
      // Matches Telugu, Hindi, transliterated, and English audio play commands
      // BEFORE hitting the slow server NLU, so playback is instant.
      // Also matches when the user types JUST the stotram name (no "play" keyword).
      const isKnownStotramName = (
        /lalitha sahasranamam|lalitha sahasranama|venkateswara suprabhatam|suprabhatam|sahasranamam/i.test(corrected) ||
        /లలితా సహస్రనామం|లలిత సహస్రనామం|సహస్రనామం|వేంకటేశ్వర సుప్రభాతం|సుప్రభాతం/.test(corrected)
      );
      const isMultilingualPlayIntent = isKnownStotramName || (
        /play.*suprabhatam|play.*chant|play.*prayer|play.*bhajan|play.*stotram|play.*lalitha|vinipinchu/i.test(corrected) ||
        /వినిపించు|సుప్రభాతం|భజన|స్తోత్రం|కీర్తన|పాడు|ప్లే|ఆడియో/.test(corrected) ||
        /bajao|sunao|chalao|gao.*bhajan|play.*mantra/i.test(corrected)
      );

      if (isMultilingualPlayIntent) {
        // Detect which stotram from the full query text
        const isVijayawada = /lalitha|లలితా|లలిత|సహస్రనామం|sahasranamam|vijayawada|విజయవాడ|durga/i.test(corrected);
        const isTirupati = !isVijayawada && /venkat|venkateswara|వేంకటేశ్వర|tirupati|suprabhatam|సుప్రభాతం/i.test(corrected);
        // Determine stotram name and which file to play
        const stotramName = isVijayawada ? 'Lalitha Sahasranamam' : 'Venkateswara Suprabhatam';
        const audioFile = isVijayawada ? '/audio/Lalitha Sahasranamam.mp3' : '/audio/Venkateswara Suprabhatam.mp3';
        const localFallback = audioFile || getDefaultAudio(sector);
        const isTeluguQuery = /[\u0C00-\u0C7F]/.test(corrected);
        const botMessage = isTeluguQuery
          ? `🎵 ${stotramName} ప్రారంభిస్తున్నాను... YouTube ద్వారా వినండి. 🙏`
          : `🎵 Playing **${stotramName}** via YouTube — tap Play below to listen.`;

        // ── YOUTUBE VIDEO MAPPING (Commercial-safe embeds) ────────────────
        const ytMap = {
          'Venkateswara Suprabhatam': { videoId: '0n8JARfCkBs', artist: 'M.S. Subbulakshmi' },
          'Lalitha Sahasranamam':     { videoId: 'uT-4GN1Gfqo', artist: 'Traditional' },
        };
        const ytInfo = ytMap[stotramName] || ytMap['Venkateswara Suprabhatam'];
        // ─────────────────────────────────────────────────────────────────

        setMessages(prev => [...prev, {
          role: 'bot',
          content: botMessage,
          meta: {
            audioUrl: localFallback,
            title: stotramName,
            youtubeId: ytInfo.videoId,
            youtubeTitle: stotramName,
            youtubeArtist: ytInfo.artist,
          }
        }]);
        // Show a small prompt so user can explicitly enable audio playback
        setAudioPrompt({ url: localFallback, title: stotramName });
        // ── AUTOPLAY-SAFE PLAYBACK ──────────────────────────────────────────
        // Play the requested local file IMMEDIATELY (synchronous, no await = no autoplay block)
        // then silently swap to the Sacred Memory blob URL in the background.
        const playEl = audioRef.current || new Audio();
        playEl.pause();
        playEl.src = localFallback;
        playEl.volume = 1.0;
        playEl.play().catch(err => {
          console.warn('[Chatbot Audio] Play failed:', err);
          // Notify user and fallback to speech synthesis so they still hear the content
          const fallbackMsg = isTeluguQuery ? `${stotramName} ప్రారంభిస్తున్నాను...` : `Playing ${stotramName} from your Sacred Memory...`;
          setMessages(prev => [...prev, { role: 'bot', content: `${fallbackMsg} (audio playback blocked — using speech fallback)` }]);
          try { handleSpeak(fallbackMsg); } catch (e) { console.warn('Speech fallback failed', e); }
        });
        attachAudioListeners(playEl);
        audioRef.current = playEl;
        setIsAudioPlaying(true);
        setIsAudioPaused(false);
        // Background: swap to personalised blob if available (no await needed at start)
        getPersistedAudioURL(sector).then(customUrl => {
          if (customUrl && audioRef.current === playEl) {
            const t = playEl.currentTime;
            playEl.pause();
            playEl.src = customUrl;
            playEl.currentTime = t;
            playEl.play().catch(() => {});
          }
        }).catch(() => {});
        // ───────────────────────────────────────────────────────────────────
        setIsLoading(false);
        setInput('');
        return;
      }
      // ── END FAST PRE-CHECK ─────────────────────────────────────────────────

      // Check for play intent via server NLU
      try {
        const pi = await fetch(`/api/ai/parse-intent`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: corrected }) }).then(r => r.json()).catch(() => null);
        if (pi && pi.parsed && pi.parsed.name === 'play') {
          const item = (pi.parsed.entities && (pi.parsed.entities.item || pi.parsed.entities.destination)) || corrected;
          // lookup prayer
          const pray = await fetch(`/api/ai/prayer?name=${encodeURIComponent(item)}`).then(r => r.json()).catch(() => null);
          if (pray && pray.ok) {
            if (pray.mode === 'audio' && pray.url) {
              // Check Sacred Memory (IndexedDB) first for personalized audio
              const customUrl = await getPersistedAudioURL(sector);
              const localFolderFallback = getDefaultAudio(sector);
              
              // Force local asset path, completely bypassing the external pray.url 
              // to prevent network blocking/Archive.org 404s
              const audioUrlToPlay = customUrl || localFolderFallback;

              // play audio via browser
              setMessages(prev => [...prev, { role: 'bot', content: `Playing ${pray.entry.title}...`, meta: { audioUrl: audioUrlToPlay, title: pray.entry.title } }]);
              setAudioPrompt({ url: audioUrlToPlay, title: pray.entry.title });
              try {
                const playEl = audioRef.current || new Audio();
                playEl.pause();
                playEl.src = audioUrlToPlay;
                playEl.volume = 1.0;
                  playEl.play().catch(err => {
                    console.warn('Audio play failed', err);
                    setMessages(prev => [...prev, { role: 'bot', content: `Playing ${pray.entry.title}... (audio blocked — using speech fallback)` }]);
                    try { handleSpeak(pray.entry.title || pray.entry?.description || 'Reciting prayer'); } catch (e) { console.warn('Speech fallback failed', e); }
                  });
                attachAudioListeners(playEl);
                audioRef.current = playEl;
                setIsAudioPlaying(true);
                setIsAudioPaused(false);
              } catch (e) { console.warn('Audio element creation failed', e); }
              setIsLoading(false);
              setInput('');
              return;
            }
            // mode text: try server TTS, else browser TTS
            const textToPlay = (pray.text || pray.entry?.text_sample || pray.entry?.description || `Playing ${pray.entry?.title}`);
            // try server-side TTS
            const ttsResp = await fetch('/api/ai/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: textToPlay }) });
            if (ttsResp && ttsResp.ok) {
              const buf = await ttsResp.arrayBuffer();
              const blob = new Blob([buf], { type: 'audio/mpeg' });
              const url = URL.createObjectURL(blob);
              const playEl = audioRef.current || new Audio();
              playEl.pause();
              playEl.src = url;
              playEl.volume = 1.0;
              setMessages(prev => [...prev, { role: 'bot', content: `Playing ${pray.entry.title}...`, meta: { audioUrl: url, title: pray.entry.title } }]);
              setAudioPrompt({ url, title: pray.entry.title });
              playEl.play().catch(err => { console.warn('TTS audio play failed', err); setMessages(prev => [...prev, { role: 'bot', content: `Reciting ${pray.entry.title}... (TTS playback blocked — using speech fallback)` }]); handleSpeak(textToPlay); });
              attachAudioListeners(playEl);
              audioRef.current = playEl;
              setIsAudioPlaying(true);
              setIsAudioPaused(false);
              setIsLoading(false);
              setInput('');
              return;
            } else {
              // fallback to browser speech synthesis
              setMessages(prev => [...prev, { role: 'bot', content: `Reciting ${pray.entry.title}...` }]);
              handleSpeak(textToPlay);
              setIsLoading(false);
              setInput('');
              return;
            }
          }
        }
      } catch (e) {
        console.warn('Play-intent handling failed', e);
      }
      if (onSendMessage) {
        const response = await onSendMessage(finalQuery, messages);
        responseText = response.explanation || String(response);
        setMessages(prev => [...prev, { role: 'bot', content: responseText, ...response }]);
        if (autoSpeak) handleSpeak(responseText);
      } else {
        const external = await isExternalAvailable();
        if (external) {
          // Add placeholder bot message and stream into it
          setMessages(prev => [...prev, { role: 'bot', content: '', meta: { streaming: true } }]);
          const onChunk = (chunk) => {
            setMessages(prev => {
              const copy = [...prev];
              const lastIdx = copy.length - 1;
              if (lastIdx >= 0) {
                copy[lastIdx] = { ...copy[lastIdx], content: (copy[lastIdx].content || '') + chunk };
              }
              return copy;
            });
          };

          try {
            responseText = await callAIStream({ prompt: finalQuery, context: `${currentIntel.name} context. Neural Context: ${JSON.stringify(aiContext)}`, sector, onChunk, history: messages });
            // finalize
            setMessages(prev => {
              const copy = [...prev];
              const lastIdx = copy.length - 1;
              if (lastIdx >= 0) copy[lastIdx] = { ...copy[lastIdx], content: (copy[lastIdx].content || '') };
              return copy;
            });
            if (autoSpeak) handleSpeak(responseText);
          } catch (streamErr) {
            console.error('Streaming failed, falling back to non-stream:', streamErr);
            // remove placeholder
            setMessages(prev => prev.slice(0, -1));
            const result = await callAI({ prompt: finalQuery, context: `${currentIntel.name} context. Neural Context: ${JSON.stringify(aiContext)}`, mode: 'auto', signal: abortControllerRef.current.signal, sector, history: messages });
            const text = result.raw?.answer || result.raw?.data?.choices?.[0]?.message?.content || JSON.stringify(result.raw);
            responseText = String(text);
            setMessages(prev => [...prev, { role: 'bot', content: responseText, ...result.raw }]);
            if (autoSpeak) handleSpeak(responseText);
          }
        } else {
          const result = await callAI({ prompt: finalQuery, context: `${currentIntel.name} context. Neural Context: ${JSON.stringify(aiContext)}`, mode: 'auto', signal: abortControllerRef.current.signal, sector, history: messages });
          const text = result.raw?.answer || result.raw?.data?.choices?.[0]?.message?.content || JSON.stringify(result.raw);
          responseText = String(text);
          setMessages(prev => [...prev, { role: 'bot', content: responseText, ...result.raw }]);
          if (autoSpeak) handleSpeak(responseText);
          
          try {
            const cacheKey = finalQuery.toLowerCase().replace(/\[language:[^\]]+\]/i, '').trim();
            const cache = JSON.parse(localStorage.getItem('darshan_ai_cache') || '{}');
            cache[cacheKey] = responseText;
            const keys = Object.keys(cache);
            if (keys.length > 20) delete cache[keys[0]];
            localStorage.setItem('darshan_ai_cache', JSON.stringify(cache));
          } catch(e) {}
        }
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
         console.error("Chat Error:", error);
         const is501 = error.message && (error.message.includes('501') || error.message.includes('offline') || error.message.includes('failed') || error.message.includes('NetworkError') || error.message.includes('fetch'));
         const errCode = is501 ? '501' : '500';
         const errorFallback = is501
            ? "The chatbot service is offline. Conversational chat features are temporarily unavailable."
            : `An unexpected error occurred (Status ${errCode}: System Interface Failure).`;

         const errorDetails = {
           status: is501 ? 501 : 500,
           code: is501 ? 'CHAT_SERVICE_OFFLINE' : 'CHAT_EXCEPTION',
           message: error.message || String(error),
           component: 'src/components/AiChatbot.jsx -> submitQuery()',
           stack: error.stack || 'No stack trace details captured.',
           apiEndpoint: '/api/ai/chat',
           troubleshooting: is501 
             ? "Verify the backend server is running and configured. Check if the LLM API keys are set up in server/.env and the server has internet access."
             : "Inspect browser console and node backend server log outputs. Verify database migrations are complete and API port matches."
         };

         setMessages(prev => [...prev, { 
           role: 'bot', 
           content: errorFallback, 
           isError: true, 
           errorDetails 
         }]);
         if (autoSpeak) handleSpeak(errorFallback);
      }
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setIsLoading(false);
    window.speechSynthesis.cancel();
  };

  const handleClearHistory = () => {
    if (window.confirm("Clear chat history?")) {
      setMessages([{ role: 'bot', content: LANG_METADATA[selectedLang].greeting(currentIntel.name, currentIntel.mantra), meta: { type: 'GREETING' } }]);
      persistenceService.clearChatHistory().catch(e => console.warn(e));
    }
  };

  const handleLocate = () => {
    console.log("[LOCATE] Initiate user positioning...");
    setLocationStatus('searching');
    // If permissions API available, give quick feedback if denied
    if (navigator.permissions && navigator.permissions.query) {
      try {
        navigator.permissions.query({ name: 'geolocation' }).then((perm) => {
          console.debug('[DIAG] Geolocation permission state=', perm.state);
          if (perm.state === 'denied') {
            setLocationStatus('error');
            alert('Location permission is denied for this site. Please enable location access in your browser settings and retry.');
            setTimeout(() => setLocationStatus('idle'), 2000);
            return;
          }
        }).catch(() => {});
      } catch (e) {}
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          console.debug('[DIAG] Geolocation success coords=', latitude, longitude);
          console.log(`[LOCATE] Position found: ${latitude}, ${longitude}`);
          // Find nearest sector hub and fly to its center for better local context
          const nearest = (() => {
            try {
              const entries = Object.entries(sectorIntelMap || {});
              if (!entries || entries.length === 0) return null;
              const toRad = (v) => v * Math.PI / 180;
              const haversine = (lat1, lon1, lat2, lon2) => {
                const R = 6371; // km
                const dLat = toRad(lat2 - lat1);
                const dLon = toRad(lon2 - lon1);
                const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                return R * c;
              };

              let best = null;
              for (const [key, val] of entries) {
                const coords = val.coords || val.center || val.location || null;
                if (!coords || coords.length < 2) continue;
                const lat = coords[0];
                const lon = coords[1];
                const d = haversine(latitude, longitude, lat, lon);
                if (best === null || d < best.dist) best = { key, dist: d, coords: [lat, lon], meta: val };
              }
              return best;
            } catch (e) { return null; }
          })();

          if (nearest && onFlyTo) {
            console.log(`[LOCATE] Nearest sector: ${nearest.key} (${nearest.dist.toFixed(2)} km)`);
            // Pass the sector id and display name so parent can auto-switch sector
            onFlyTo(nearest.coords, 15, nearest.key, (nearest.meta && (nearest.meta.name || nearest.meta.label)) || nearest.key);
          } else {
            if (onFlyTo) onFlyTo([latitude, longitude], 17, null, 'My Location');
          }
          setLocationStatus('found');
          setTimeout(() => setLocationStatus('idle'), 3000);
        },
        (err) => {
          console.error("[LOCATE] Geolocation error:", err);
          console.debug('[DIAG] Geolocation error code/message', err.code, err.message);
          if (currentIntel.coords && onFlyTo) {
            console.log("[LOCATE] Falling back to sector coords:", currentIntel.coords);
            onFlyTo(currentIntel.coords, 17);
            setLocationStatus('found');
          } else {
            setLocationStatus('error');
          }
          setTimeout(() => setLocationStatus('idle'), 3000);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      console.warn("[LOCATE] Geolocation not supported by browser.");
      if (currentIntel.coords && onFlyTo) {
        // Use current sector info to ask parent to focus
        onFlyTo(currentIntel.coords, 17, sector, currentIntel.name || sector);
        setLocationStatus('found');
      } else {
        setLocationStatus('error');
      }
      setTimeout(() => setLocationStatus('idle'), 3000);
    }
  };

  const [isListening, setIsListening] = useState(false);
  const [debugMode, setDebugMode] = useState(localStorage.getItem('darshan_siri_debug') === '1');
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const [voiceAssistantEnabled, setVoiceAssistantEnabled] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [toast, setToast] = useState(null); // { message, type }
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'info', ms = 3000) => {
    try {
      setToast({ message, type });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToast(null), ms);
    } catch (e) { console.warn('showToast failed', e); }
  };

  const attachAudioListeners = (el) => {
    if (!el) return;
    el.onplay = () => { setIsAudioPlaying(true); setIsAudioPaused(false); };
    el.onpause = () => { setIsAudioPlaying(false); setIsAudioPaused(true); };
    el.onended = () => { setIsAudioPlaying(false); setIsAudioPaused(false); setAudioPrompt(null); };
    el.onerror = () => { setIsAudioPlaying(false); setIsAudioPaused(false); };
    el.ontimeupdate = () => { try { setAudioCurrentTime(el.currentTime || 0); } catch (e) {} };
    el.onloadedmetadata = () => { try { setAudioDuration(el.duration || 0); } catch (e) {} };
    el.ondurationchange = () => { try { setAudioDuration(el.duration || 0); } catch (e) {} };
  };

  const pauseAudio = () => {
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsAudioPaused(true);
        setIsAudioPlaying(false);
        setMessages(prev => [...prev, { role: 'bot', content: 'Paused audio.' }]);
        showToast('Audio paused', 'info', 1500);
      }
    } catch (e) { console.warn('Pause failed', e); }
  };

  const resumeAudio = async () => {
    try {
      if (audioRef.current) {
        await audioRef.current.play().catch(() => {});
        setIsAudioPaused(false);
        setIsAudioPlaying(true);
        setMessages(prev => [...prev, { role: 'bot', content: 'Resumed audio.' }]);
          showToast('Audio resumed', 'info', 1500);
      }
    } catch (e) { console.warn('Resume failed', e); }
  };

  const stopAudio = () => {
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        try { audioRef.current.currentTime = 0; } catch (e) {}
        setIsAudioPlaying(false);
        setIsAudioPaused(false);
        setAudioPrompt(null);
        setAudioCurrentTime(0);
        setAudioDuration(0);
        setMessages(prev => [...prev, { role: 'bot', content: 'Stopped audio.' }]);
          showToast('Audio stopped', 'info', 1500);
      }
    } catch (e) { console.warn('Stop failed', e); }
  };

  const seekAudio = (seconds) => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = Number(seconds);
        setAudioCurrentTime(Number(seconds));
      }
    } catch (e) { console.warn('Seek failed', e); }
  };

  // Robust SpeechRecognition lifecycle: create/start/stop and recreate on end.
  const handleFinalSpeech = (t) => {
    try {
      setInput(t);
      const lowered = t.toLowerCase();
      const wakeRE = /(?:hey\s*darshan|darshan|hey\s*siri|siri)/i;
      const playRE = /^(?:play|listen to|listen|పాడు|వినిపించు)\b/i;
      const stopRE = /\b(stop|pause|halt|stop playing|pause playing|ఆపు|స్టాప్)\b/i;
      const resumeRE = /\b(resume|continue|start|play)\b/i;

      // If user asks to stop — stop audio, speech, and abort pending AI requests
      if (stopRE.test(lowered)) { 
        try { stopAudio(); } catch (e) {}
        try { stopSpeech(); } catch (e) {}
        try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
        showToast('Stopped current activity', 'info', 1200);
        return;
      }
      if (resumeRE.test(lowered) && /^\s*(resume|continue|start|play)\s*$/i.test(lowered)) { resumeAudio(); return; }

      if (wakeRE.test(lowered)) {
        const cleaned = t.replace(wakeRE, '').trim();
        // Interrupt current actions (audio, TTS, pending requests)
        try { stopAudio(); } catch (e) {}
        try { stopSpeech(); } catch (e) {}
        try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
        // Temporarily stop recognition to avoid duplicate captures and allow processing
        try { recognitionRef.current?.stop?.(); } catch (e) {}
        try { recognitionRef.current = null; } catch (e) {}
        // Dispatch global stop so other voice controllers release mic
        try { window.dispatchEvent(new Event('darshan:stop-voice')); } catch (e) {}
        showToast('Processing new command', 'info', 1000);
        handleSubmitExternal(`${cleaned || t} [LANGUAGE:${selectedLang.toUpperCase()}]`);
        // restart recognition shortly afterwards if assistant still enabled
        setTimeout(() => { try { if (voiceAssistantEnabled) ensureRecognitionStarted(); } catch (e) {} }, 1200);
      } else if (playRE.test(t) || /lalitha|hanuman|hanuman chalisa|suprabhatam|sahasranamam/i.test(lowered)) {
        // Interrupt current actions and play requested audio
        try { stopAudio(); } catch (e) {}
        try { stopSpeech(); } catch (e) {}
        try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
        try { recognitionRef.current?.stop?.(); } catch (e) {}
        try { recognitionRef.current = null; } catch (e) {}
        try { window.dispatchEvent(new Event('darshan:stop-voice')); } catch (e) {}
        showToast('Processing play command', 'info', 1000);
        handleSubmitExternal(`${t} [LANGUAGE:${selectedLang.toUpperCase()}]`);
        setTimeout(() => { try { if (voiceAssistantEnabled) ensureRecognitionStarted(); } catch (e) {} }, 1200);
      } else {
        if (voiceAssistantEnabled) {
          // Interrupt whatever was happening and handle this new query
          try { stopAudio(); } catch (e) {}
          try { stopSpeech(); } catch (e) {}
          try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
          try { recognitionRef.current?.stop?.(); } catch (e) {}
          try { recognitionRef.current = null; } catch (e) {}
          try { window.dispatchEvent(new Event('darshan:stop-voice')); } catch (e) {}
          showToast('Processing new command', 'info', 1000);
          handleSubmitExternal(`${t} [LANGUAGE:${selectedLang.toUpperCase()}]`);
          setTimeout(() => { try { if (voiceAssistantEnabled) ensureRecognitionStarted(); } catch (e) {} }, 1200);
        }
      }
    } catch (e) { console.warn('handleFinalSpeech failed', e); }
  };

  const createRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;
    try {
      const r = new SpeechRecognition();
      r.continuous = true;
      r.interimResults = true;
      r.lang = selectedLang === 'te' ? 'te-IN' : selectedLang === 'hi' ? 'hi-IN' : 'en-IN';
      r.onstart = () => { setIsListening(true); if (debugMode) console.debug('[DEBUG] recognition.onstart'); };
      r.onresult = (ev) => {
        try {
          let interim = '';
          let final = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const res = ev.results[i];
            if (res.isFinal) final += res[0].transcript + ' ';
            else interim += res[0].transcript + ' ';
          }
          if (interim) setInput(interim.trim());
          if (final) handleFinalSpeech(final.trim());
        } catch (e) { console.warn('Speech result parse failed', e); }
      };
      r.onerror = (err) => {
        const errName = err && (err.error || err.name) ? (err.error || err.name) : '';
        // Ignore expected aborts triggered by our cleanup/restarts
        if (errName === 'aborted' || errName === 'AbortError') {
          if (debugMode) console.debug('[DEBUG] recognition aborted (expected)', err);
          return;
        }
        // Ignore transient no-speech errors quietly
        if (errName === 'no-speech') {
          if (debugMode) console.debug('[DEBUG] recognition no-speech');
          return;
        }
        console.warn('Speech recognition error', err);
        if (debugMode) console.debug('[DEBUG] recognition.onerror', err);
        setIsListening(false);
        // permission denied -> disable assistant
        if (err && (err.error === 'not-allowed' || err.name === 'NotAllowedError')) {
          setVoiceAssistantEnabled(false);
          showToast('Microphone permission denied. Please allow microphone access.', 'error', 5000);
        }
      };
      r.onend = () => {
        setIsListening(false);
        if (debugMode) console.debug('[DEBUG] recognition.onend — will restart if enabled', { voiceAssistantEnabled });
        recognitionRef.current = null;
        // recreate and restart after a small delay if still enabled
        if (voiceAssistantEnabled) {
          setTimeout(() => { try { ensureRecognitionStarted(); } catch (e) {} }, 250);
        }
      };
      return r;
    } catch (e) { console.warn('createRecognition failed', e); return null; }
  };

  const ensureRecognitionStarted = async () => {
    if (!voiceAssistantEnabled) return;
    if (!window) return;
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) return;
    try {
      // Ask other voice controllers to release mic resources first
      try { window.dispatchEvent(new Event('darshan:stop-voice')); if (debugMode) console.debug('[DEBUG] dispatched darshan:stop-voice before starting recognition'); } catch (e) {}
      if (!recognitionRef.current) recognitionRef.current = createRecognition();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          showToast('Voice assistant listening', 'info', 2000);
        } catch (e) {
          // if start fails, recreate and retry once
          recognitionRef.current = createRecognition();
          if (recognitionRef.current) try { recognitionRef.current.start(); showToast('Voice assistant listening', 'info', 2000); } catch (err) { console.warn('Recognition start retry failed', err); showToast('Voice assistant failed to start', 'error', 3000); }
        }
      }
    } catch (e) { console.warn('ensureRecognitionStarted failed', e); }
  };

  useEffect(() => {
    if (voiceAssistantEnabled) ensureRecognitionStarted();
    else {
      try { recognitionRef.current?.stop?.(); } catch (e) {}
      recognitionRef.current = null;
      setIsListening(false);
      showToast('Voice assistant disabled', 'info', 1200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceAssistantEnabled, selectedLang]);

  useEffect(() => {
    const checkDebug = () => setDebugMode(localStorage.getItem('darshan_siri_debug') === '1');
    checkDebug();
    const onStorageDebug = (e) => { if (e.key === 'darshan_siri_debug') checkDebug(); };
    window.addEventListener('storage', onStorageDebug);
    const onStopAudio = () => {
      try { stopAudio(); } catch (e) {}
      try { stopSpeech(); } catch (e) {}
      try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
      // Force-pause and reset any HTMLAudioElements on the page (covers external players)
      try {
        const audios = Array.from(document.querySelectorAll('audio'));
        audios.forEach(a => {
          try { a.pause(); } catch (e) {}
          try { a.currentTime = 0; } catch (e) {}
        });
      } catch (e) { /* ignore */ }
      showToast('Stopped audio (dev)', 'info', 1200);
    };
    window.addEventListener('darshan:stop-audio', onStopAudio);
    return () => {
      window.removeEventListener('storage', onStorageDebug);
      window.removeEventListener('darshan:stop-audio', onStopAudio);
    };
  }, []);

  // Dev helper: force release mic and stop all recognizers/streams
  const forceReleaseMic = async () => {
    try {
      console.debug('[DEV] forceReleaseMic invoked');
    } catch (e) {}
    try { window.dispatchEvent(new Event('darshan:stop-voice')); } catch (e) {}
    try { if (recognitionRef.current) { recognitionRef.current.abort?.(); recognitionRef.current.stop?.(); recognitionRef.current = null; } } catch (e) {}
    try { stopAudio(); } catch (e) {}
    try { stopSpeech(); } catch (e) {}
    try { if (abortControllerRef.current) { abortControllerRef.current.abort(); abortControllerRef.current = null; } } catch (e) {}
    // Attempt to get and immediately stop a fresh MediaStream to clear browser indicator
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const constraints = { audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true } };
        const s = await navigator.mediaDevices.getUserMedia(constraints);
        try { s.getTracks().forEach(t => t.stop()); } catch (e) {}
      }
    } catch (e) {
      console.debug('[DEV] forceReleaseMic getUserMedia failed (may be denied):', e);
    }
    showToast('Developer: mic release attempted', 'info', 1600);
  };

  const startListening = () => {
    try {
      setVoiceAssistantEnabled(true);
      ensureRecognitionStarted();
      showToast('Voice assistant enabled', 'info', 1200);
    } catch (e) {
      console.warn('Start listening failed', e);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    try {
      setVoiceAssistantEnabled(false);
      if (debugMode) console.debug('[DEBUG] stopListening called');
      try { recognitionRef.current?.abort?.(); } catch (e) {}
      try { recognitionRef.current?.stop?.(); } catch (e) {}
      recognitionRef.current = null;
      setIsListening(false);
    } catch (e) {
      console.warn('Stop listening failed', e);
      setIsListening(false);
    }
  };

  useEffect(() => {
    // expose dev helper on window for quick console debugging
    try { window.forceDarshanReleaseMic = forceReleaseMic; } catch (e) {}
    return () => { try { window.forceDarshanReleaseMic = undefined; } catch (e) {} };
  }, []);

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleReaction = (msgId, type) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, reaction: m.reaction === type ? null : type } : m));
  };
  const handlePin = (msgId) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, pinned: !m.pinned } : m));
  };
  const handleCopy = (content) => {
    navigator.clipboard.writeText(content).catch(() => {});
    showToast('Message copied!', 'success');
  };
  const handleExportChat = () => {
    const text = messages.map(m => {
      const time = m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : '';
      return `[${time}] ${m.role.toUpperCase()}: ${m.content}`;
    }).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `darshan-chat-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Chat exported', 'success');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      if (darshanMode) {
        // Build a Darshan timings query from the typed temple name
        const templeName = input.trim();
        const q = `Darshan timings for ${templeName} [LANGUAGE:${selectedLang.toUpperCase()}]`;
        setDarshanMode(false);
        setInput('');
        handleSubmitExternal(q);
        return;
      }
      handleSubmitExternal(`${input} [LANGUAGE:${selectedLang.toUpperCase()}]`);
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 animate-fade-in font-outfit relative">
      {/* Toast */}
      {toast && (
        <div className={`absolute right-6 top-6 z-[99999] px-4 py-2 rounded-xl text-sm font-bold ${toast.type === 'error' ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'}`}>
          {toast.message}
        </div>
      )}
      <div className="flex-1 bg-white/80 backdrop-blur-2xl rounded-[2.5rem] flex flex-col pointer-events-auto relative overflow-hidden shadow-[0_30px_60px_-15px_rgba(79,70,229,0.15)] border border-white/60">
        {/* HEADER */}
        <div className="bg-white/40 backdrop-blur-md py-4 px-6 flex items-center justify-between relative overflow-hidden shrink-0 border-b border-white/60 shadow-sm">
          <div className="absolute inset-0 opacity-[0.03] bg-[url('/noise.png')] mix-blend-overlay" />
          <div className="absolute top-0 left-[-100%] w-full h-full bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent skew-x-[-20deg] animate-shine pointer-events-none" />
          <div className="flex items-center justify-between relative z-10 w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-sm relative group">
                <Bot size={22} className="text-indigo-600 group-hover:scale-110 transition-transform" />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full animate-pulse" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2 mb-0.5">
                  {!isOnline && <div className="text-[8px] font-black text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md border border-rose-100 flex items-center gap-1 uppercase tracking-widest"><WifiOff size={8} /> Offline</div>}
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] opacity-80">Grid Intelligence</div>
                  <div className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-100 flex items-center gap-1 uppercase tracking-widest" title="Active Temple Context"><MapPin size={8} /> {currentIntel.name || sector}</div>
                </div>
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter leading-none font-outfit">Darshan Assistant</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleExportChat} title="Export Chat History" className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-indigo-600 border border-slate-200 transition-all shadow-sm"><Download size={15} /></button>
              <input ref={fileInputRef} onChange={handleFileSelected} type="file" accept="audio/*" style={{ display: 'none' }} />
              <button onClick={handleUploadClick} title="Upload audio to local library" className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-900 border border-slate-200 transition-all shadow-sm"><Upload size={15} /></button>
              <button onClick={() => setVoiceAssistantEnabled(v => !v)} title="Toggle Voice Assistant" className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-all shadow-sm ${voiceAssistantEnabled ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-900 border-slate-200'}`}>
                <Mic size={15} />
              </button>
              {debugMode && (
                <button onClick={forceReleaseMic} title="Dev: Force release mic" className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center hover:bg-rose-100 text-rose-600 border border-rose-200 transition-all shadow-sm">
                  <Terminal size={14} />
                </button>
              )}
              <button onClick={handleClearHistory} className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-all shadow-sm"><Trash2 size={15} /></button>
              <button onClick={onClose} className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-900 border border-slate-200 transition-all shadow-sm"><X size={18} /></button>
            </div>
          </div>
        </div>

        {/* LANG & MODULES TOGGLE */}
        <div className="flex gap-2 p-5 bg-white/30 backdrop-blur-md border-b border-white/50 shrink-0">
          {Object.keys(LANG_METADATA).map(l => (
            <button key={l} onClick={() => setSelectedLang(l)} className={`px-6 py-3 rounded-2xl text-[10px] font-black transition-all border ${selectedLang === l ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/20' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-400 shadow-sm'}`}>{LANG_METADATA[l].label}</button>
          ))}
          <div className="flex-1" />
          <button onClick={() => setShowFutureModules(!showFutureModules)} className={`px-6 py-3 rounded-2xl text-[10px] font-black transition-all border flex items-center gap-2 shadow-sm ${showFutureModules ? 'bg-indigo-900 text-white border-indigo-900' : 'bg-white text-slate-700 border-slate-200'}`}>
            {showFutureModules ? <X size={14} /> : <LayoutGrid size={14} />} Modules
          </button>
        </div>

        {/* MODULES OVERLAY */}
        <AnimatePresence>
          {showFutureModules && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute inset-x-0 bottom-0 top-[180px] bg-white/98 backdrop-blur-3xl z-[100] flex flex-col p-8 shadow-2xl border-t border-slate-100">
              <div className="flex justify-between items-center mb-8 shrink-0">
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Tactical AI Modules</h3>
                <button onClick={() => setShowFutureModules(false)} className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-rose-600 transition-all"><X size={24} /></button>
              </div>
              <div className="flex-1 overflow-y-auto pb-10 sacred-scrollbar">
                <div className="grid grid-cols-2 gap-5">
                  {FUTURE_AI_MODULES.map((mod, i) => (
                    <div key={i} onClick={() => { handleSubmitExternal(mod.name); setShowFutureModules(false); }} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-indigo-400 cursor-pointer group shadow-sm transition-all">
                      <div className={`p-4 rounded-2xl mb-5 w-fit ${mod.color} shadow-sm`}>{mod.icon}</div>
                      <h3 className="text-xs font-black text-slate-900 mb-2 uppercase group-hover:text-indigo-600">{mod.name}</h3>
                      <p className="text-[10px] text-slate-500 leading-tight">{mod.desc}</p>
                    </div>
                  ))}
                  {/* Audio enable prompt (toast) */}
                  {audioPrompt && (
                    <div className="fixed left-1/2 -translate-x-1/2 bottom-28 z-[30000] bg-white/95 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-xl">
                      <div className="flex-1">
                        <div className="text-sm font-black">Audio available</div>
                        <div className="text-xs text-slate-600">Tap Play to enable sacred audio playback</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => { playAudio(audioPrompt.url, audioPrompt.title); setAudioPrompt(null); }} className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold">Play</button>
                        <button onClick={() => setAudioPrompt(null)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">Dismiss</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CHAT STREAM */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth relative z-10 sacred-scrollbar bg-slate-50/20">
          {messages.some(m => m.pinned) && (
            <div className="bg-amber-50/80 backdrop-blur-md rounded-[2rem] p-4 border border-amber-200/50 shadow-sm mb-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-amber-700 mb-1 px-2">
                <Pin size={14} className="fill-amber-700" />
                <span className="text-[10px] font-black uppercase tracking-widest">Pinned Messages</span>
              </div>
              <div className="flex flex-col gap-2">
                {messages.filter(m => m.pinned).map(m => (
                  <div key={'pin-'+m.id} className="bg-white rounded-2xl p-4 text-sm text-slate-700 shadow-sm border border-amber-100 flex justify-between items-start group">
                    <div className="line-clamp-2 max-w-[90%] markdown-prose text-xs"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                    <button onClick={() => handlePin(m.id)} className="text-amber-400 hover:text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity"><X size={14} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[90%] ${msg.role === 'user' ? 'ml-auto' : 'mr-auto'}`}>
              {msg.isError ? (
                <div className="bg-slate-950/95 border border-rose-500/20 backdrop-blur-2xl p-6 rounded-[2rem] text-slate-100 max-w-xl shadow-2xl relative overflow-hidden font-outfit mt-2 animate-fade-in-up">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl animate-pulse pointer-events-none" />
                  
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[9px] font-black tracking-[0.2em] uppercase px-2 py-0.5 bg-rose-500/20 border border-rose-500/30 text-rose-400 rounded-md">
                      ERROR {msg.errorDetails?.status || 501}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider text-rose-300">
                      {msg.errorDetails?.code || 'DIVINE_INTERRUPTION'}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-200 mb-4 leading-relaxed">
                    {msg.content}
                  </p>

                  {/* Dev Accordion */}
                  <details className="group border border-white/5 bg-slate-900/50 rounded-xl overflow-hidden transition-all duration-200">
                    <summary className="flex items-center justify-between p-3 cursor-pointer select-none text-[11px] font-black uppercase text-indigo-400 tracking-wider hover:bg-white/5 transition-all">
                      <div className="flex items-center gap-2">
                        <span>🛠️</span>
                        <span>Developer Diagnostics</span>
                      </div>
                      <span className="text-xs transition-transform group-open:rotate-180">▼</span>
                    </summary>
                    <div className="p-4 border-t border-white/5 bg-slate-950/55 flex flex-col gap-3 leading-relaxed">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Exception Class</span>
                        <span className="font-mono text-rose-300 text-xs font-semibold select-text break-all">
                          {msg.errorDetails?.message}
                        </span>
                      </div>
                      
                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Component Scope</span>
                        <span className="font-mono text-slate-300 text-xs select-text">
                          {msg.errorDetails?.component}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase text-indigo-400 tracking-wider mb-1">How to fix for Developers</span>
                        <p className="text-[11px] font-bold text-slate-400 leading-normal">
                          {msg.errorDetails?.troubleshooting}
                        </p>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider mb-1">Code Fix Example</span>
                        <pre className="text-[10px] font-mono bg-slate-900 border border-white/5 text-emerald-400 p-3 rounded-lg overflow-x-auto select-text sacred-scrollbar">
{`// Fix verification step:
1. Open server/.env and check configurations.
2. Confirm active backend server is listening on PORT 5000.
3. Test endpoint locally:
curl -X POST http://localhost:5000/api/ai/chat \\
  -H "Content-Type: application/json" \\
  -d '{"prompt":"hello","sector":"tirupati"}'`}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>
              ) : (
                <div className={`p-6 rounded-[2.5rem] text-[15px] leading-relaxed shadow-lg transition-all border group relative ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-500 text-white rounded-tr-none font-bold px-7 border-indigo-400/30 shadow-indigo-500/20 selectable' 
                    : 'bg-white/95 backdrop-blur-sm border-slate-200/80 text-slate-800 rounded-tl-none markdown-prose shadow-slate-200/50 selectable'
                }`}>
                  {msg.pinned && (
                    <div className="absolute -top-3 -right-2 bg-amber-400 text-amber-900 rounded-full p-1.5 shadow-md border-2 border-white" title="Pinned">
                      <Pin size={12} className="fill-amber-900" />
                    </div>
                  )}
                  {msg.role === 'user' ? msg.content : <ReactMarkdown>{msg.content || ''}</ReactMarkdown>}
                  
                  <div className={`flex items-center gap-3 mt-3 text-[10px] font-medium transition-opacity ${msg.role === 'user' ? 'text-indigo-200 justify-end opacity-70' : 'text-slate-400 opacity-0 group-hover:opacity-100 justify-between'}`}>
                    <div className="flex gap-2 items-center">
                      {msg.role === 'bot' && !msg.meta?.streaming && (
                        <>
                          <button onClick={() => handleReaction(msg.id, 'up')} title="Helpful" className={`hover:text-indigo-600 transition-colors ${msg.reaction === 'up' ? 'text-indigo-600 scale-110' : ''}`}><ThumbsUp size={13} className={msg.reaction === 'up' ? 'fill-indigo-600' : ''} /></button>
                          <button onClick={() => handleReaction(msg.id, 'down')} title="Not helpful" className={`hover:text-rose-600 transition-colors ${msg.reaction === 'down' ? 'text-rose-600 scale-110' : ''}`}><ThumbsDown size={13} className={msg.reaction === 'down' ? 'fill-rose-600' : ''} /></button>
                          <div className="w-px h-3 bg-slate-200 mx-1"></div>
                          <button onClick={() => handleCopy(msg.content)} title="Copy message" className="hover:text-indigo-600 transition-colors"><Copy size={13} /></button>
                          <button onClick={() => handleSpeak(msg.content)} title="Listen to message" className="hover:text-emerald-500 transition-colors"><Volume2 size={13} /></button>
                          <button onClick={() => handlePin(msg.id)} title={msg.pinned ? "Unpin message" : "Pin message"} className={`hover:text-amber-500 transition-colors ${msg.pinned ? 'text-amber-500' : ''}`}><Pin size={13} className={msg.pinned ? 'fill-amber-500' : ''} /></button>
                        </>
                      )}
                    </div>
                    <span>{formatTime(msg.timestamp)}</span>
                  </div>
                </div>
              )}
              {msg.meta?.audioUrl && (
                <div className="mt-3">
                  <button onClick={() => playAudio(msg.meta.audioUrl, msg.meta.title)} className="px-4 py-2 bg-indigo-600 text-white rounded-xl flex items-center gap-2 shadow-sm">
                    <PlayCircle size={16} />
                    <span className="font-bold text-sm">Play {msg.meta.title || ''} (Local)</span>
                  </button>
                </div>
              )}
              {/* ── YOUTUBE SUPRABHATAM EMBED CARD ── */}
              {msg.meta?.youtubeId && (
                <SuprabhatamChatCard
                  videoId={msg.meta.youtubeId}
                  title={msg.meta.youtubeTitle || msg.meta.title || 'Suprabhatam'}
                  artist={msg.meta.youtubeArtist || 'Traditional'}
                  sector={sector}
                />
              )}
              {/* SPECIALIZED ORACLE RESPONSE CARDS */}
              {msg.darshan_summary && (() => {
                // Normalize darshan_summary into an array of cards to render
                const normalize = (raw) => {
                  // If already an object map with keys -> { wait, unit, label }
                  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
                    try {
                      return Object.entries(raw).map(([k, v]) => ({ key: k, wait: (v && (v.wait || v.value || v)) || null, unit: v && v.unit || '', label: v && v.label || '' }));
                    } catch (e) { /* fallthrough */ }
                  }
                  // If string, return single card
                  if (typeof raw === 'string') return [{ key: 'info', wait: null, unit: '', label: raw }];
                  // If array, map items
                  if (Array.isArray(raw)) {
                    return raw.map((it, idx) => {
                      if (typeof it === 'string' || typeof it === 'number') return { key: String(idx), wait: it, unit: '' };
                      if (it && typeof it === 'object') return { key: it.label || String(idx), wait: it.wait || it.value || null, unit: it.unit || '', label: it.label || '' };
                      return { key: String(idx), wait: null };
                    });
                  }
                  // Fallback: show raw as single card
                  return [{ key: 'raw', wait: raw || null, unit: '' }];
                };

                const cards = normalize(msg.darshan_summary);

                return (
                  <div className="mt-4 w-full p-4 bg-white border border-slate-100 rounded-[1.25rem] shadow-sm selectable">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-[10px] font-black uppercase tracking-[0.15em] text-indigo-600">{TRANSLATIONS[selectedLang].darshan_title} Telemetry</div>
                      
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {cards.map((c) => (
                          <div key={c.key} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all shadow-sm">
                            <div className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">{c.key}</div>
                            <div className="text-lg font-black text-slate-900 font-mono tracking-tight">
                              {c.wait != null && c.wait !== '' ? `${c.wait} ${c.unit || ''}` : (c.label ? c.label : TRANSLATIONS[selectedLang].darshan_unavailable)}
                            </div>
                            {c.label && typeof c.label === 'string' && c.label.length > 0 && <div className="text-[9px] font-bold text-slate-500 mt-1 uppercase tracking-tight">{c.label}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                );
              })()}

              {msg.lockers && (
                <div className="mt-4 w-full p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl flex flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 mb-1">Locker Hub Sync</span>
                      <span className="text-sm font-black text-slate-900 font-outfit uppercase">{msg.lockers.location}</span>
                    </div>
                    <span className={`text-xl font-black font-mono ${msg.lockers.fullness_percent > 90 ? 'text-rose-600' : 'text-indigo-600'}`}>
                      {msg.lockers.fullness_percent || 0}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${msg.lockers.fullness_percent || 0}%` }} className={`h-full ${msg.lockers.fullness_percent > 90 ? 'bg-rose-600' : 'bg-indigo-600'} shadow-sm`} />
                  </div>
                      <button
                    onClick={() => {
                      let PAC5 = [13.6780125, 79.352546875];
                      try {
                        const d = decodePlus('M9H3+623');
                        PAC5 = [d.latitudeCenter, d.longitudeCenter];
                      } catch (e) { /* fallback */ }
                      if (onFlyTo) onFlyTo(PAC5, 16, 'pac5', 'PAC-5 Hub');
                    }}
                    className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-[10px] uppercase tracking-[0.3em] hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                  >
                    SYNC HUB ON MAP
                  </button>
                </div>
              )}

              {msg.pooja_data && (
                <div className="mt-4 w-full p-6 bg-white border border-amber-100 rounded-[2.5rem] shadow-xl flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-amber-600">
                    <Sparkles size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Divine Recommendation</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 leading-tight">{msg.pooja_data.pooja}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{msg.pooja_data.benefits}</p>
                  <div className="flex items-center justify-between mt-2 p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Temple</span>
                      <span className="text-xs font-black text-slate-900">{msg.pooja_data.temple}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Cost</span>
                      <span className="text-xs font-black text-amber-600">{msg.pooja_data.cost}</span>
                    </div>
                  </div>
                </div>
              )}

               {msg.festival_data && (
                <div className="mt-4 w-full p-6 bg-white border border-indigo-100 rounded-[2.5rem] shadow-xl flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-indigo-600">
                    <Calendar size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sacred Calendar Alert</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{msg.festival_data.name}</h3>
                    <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-[9px] font-black">{msg.festival_data.date}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-indigo-100">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Rituals</span>
                      <p className="text-xs text-slate-900 font-medium">{msg.festival_data.rituals}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-indigo-100">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Step-by-Step Guide</span>
                      <p className="text-xs text-slate-900 font-medium whitespace-pre-line">{msg.festival_data.guide}</p>
                    </div>
                  </div>
                </div>
              )}

              {msg.smart_fill && (
                <div className="mt-4 w-full p-6 bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-[2.5rem] shadow-xl flex flex-col gap-5 border border-indigo-500/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-3">
                    <Sparkles className="text-amber-400 animate-pulse" size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">AI Sacred Pass Auto-Fill</span>
                  </div>
                  <div className="flex justify-between items-start border-b border-indigo-800/60 pb-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-indigo-300/70 uppercase tracking-widest">Sacred Destination</span>
                      <span className="text-lg font-black tracking-tight">{msg.smart_fill.hub || 'Tirupati'}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-bold text-indigo-300/70 uppercase tracking-widest">Confidence Index</span>
                      <span className="text-xs font-mono font-black text-emerald-400">{(msg.smart_fill.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-[9px] text-indigo-300 block mb-1">TRAVEL DATE</span>
                      <span className="font-bold">{msg.smart_fill.travel_date || 'Not Specified'}</span>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-[9px] text-indigo-300 block mb-1">PILGRIMS COUNT</span>
                      <span className="font-bold">{msg.smart_fill.pilgrims_count || 1} Devotees</span>
                    </div>
                    <div className="col-span-2 p-3 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-[9px] text-indigo-300 block mb-1">REQUESTED SERVICES</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {(msg.smart_fill.services || ['darshan']).map((s, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-indigo-500/20 text-indigo-200 border border-indigo-400/25 rounded-md text-[9px] font-black uppercase tracking-wider">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setInput(`Generate itinerary for ${msg.smart_fill.hub} on ${msg.smart_fill.travel_date || 'today'} for ${msg.smart_fill.pilgrims_count || 1} people`);
                      handleSubmitExternal(`Generate itinerary for ${msg.smart_fill.hub} on ${msg.smart_fill.travel_date || 'today'} for ${msg.smart_fill.pilgrims_count || 1} people [LANGUAGE:${selectedLang.toUpperCase()}]`);
                    }}
                    className="w-full py-4 rounded-2xl bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-[0.3em] hover:bg-amber-400 transition-all active:scale-95 shadow-lg shadow-amber-500/20"
                  >
                    GENERATE TACTICAL ITINERARY
                  </button>
                </div>
              )}

              {msg.itinerary_data && (
                <div className="mt-4 w-full p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-xl flex flex-col gap-5">
                  <div className="flex items-center gap-3 text-indigo-600">
                    <Calendar size={20} />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">AI 1-Day Tactical Planner</span>
                  </div>
                  <div className="relative border-l border-indigo-100 pl-6 ml-2 space-y-6 py-2">
                    {(msg.itinerary_data.itinerary || []).map((step, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow-sm" />
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[10px] font-black text-indigo-600 font-mono tracking-tight bg-indigo-50 px-2.5 py-1 rounded-md">{step.time}</span>
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight">{step.activity}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                  {msg.itinerary_data.pro_tips && msg.itinerary_data.pro_tips.length > 0 && (
                    <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/60">
                      <span className="text-[9px] font-black text-emerald-700 uppercase tracking-widest block mb-2">💡 PRO-TIPS</span>
                      <ul className="text-[11px] text-slate-600 list-disc list-inside space-y-1 font-medium font-outfit">
                        {msg.itinerary_data.pro_tips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {msg.itinerary_data.essential_items && msg.itinerary_data.essential_items.length > 0 && (
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">🎒 ESSENTIAL PACKING LIST</span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.itinerary_data.essential_items.map((item, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-white text-slate-700 border border-slate-200 rounded-lg text-[9px] font-bold">{item}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {msg.history_data && (
                <div className="mt-4 w-full p-7 bg-amber-50/20 border border-amber-200/50 rounded-[2.5rem] shadow-xl flex flex-col gap-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-amber-700">
                      <BookOpen size={20} />
                      <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sthala Purana manuscript</span>
                    </div>
                    {/* Telugu Female Voice Badge */}
                    <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-100/60 border border-amber-300/40 rounded-xl">
                      <span className="text-[8px] font-black text-amber-700 uppercase tracking-wider">🎙 te-IN Female</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter border-b border-amber-200/40 pb-2">{msg.history_data.title || 'Sacred Legend'}</h3>
                  <div className="text-[13px] text-slate-700 leading-relaxed font-medium font-serif italic text-justify whitespace-pre-line relative z-10 pl-2">
                    {msg.history_data.history}
                  </div>
                  {/* Soulful Telugu Listen Button */}
                  <button
                    onClick={() => {
                      if (isSpeakingTelugu) {
                        window.speechSynthesis.cancel();
                        setIsSpeakingTelugu(false);
                      } else {
                        handleSpeakTelugu(msg.history_data.history);
                      }
                    }}
                    className={`w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.25em] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-md ${
                      isSpeakingTelugu
                        ? 'bg-amber-600 text-white animate-pulse shadow-amber-500/30 shadow-lg'
                        : 'bg-amber-50 text-amber-800 border border-amber-300/60 hover:bg-amber-100'
                    }`}
                  >
                    <Headphones size={16} />
                    {isSpeakingTelugu ? '⏹ ఆపు (Stop)' : '🎵 తెలుగు లో వినండి — Indian Telugu Female Voice'}
                  </button>
                  {!teluguVoice && (
                    <p className="text-[10px] text-amber-600/70 text-center font-medium">
                      💡 Install "Google తెలుగు" voice in your OS Settings for best quality
                    </p>
                  )}
                </div>
              )}

              {msg.memory_data && (
                <div className="mt-4 w-full p-7 bg-rose-50/10 border border-rose-200/30 rounded-[2.5rem] shadow-xl flex flex-col gap-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-rose-400/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-3 text-rose-600">
                    <Heart size={20} className="fill-rose-100" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Sacred Reflection Diary</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter border-b border-rose-200/30 pb-2">{msg.memory_data.title || 'Poetic Reflection'}</h3>
                  <p className="text-sm text-slate-700 leading-relaxed font-serif whitespace-pre-line text-center italic py-2">
                    "{msg.memory_data.memory}"
                  </p>
                  <button
                    onClick={() => {
                      if (isSpeakingTelugu) {
                        window.speechSynthesis.cancel();
                        setIsSpeakingTelugu(false);
                      } else {
                        handleSpeakTelugu(msg.memory_data.memory);
                      }
                    }}
                    className={`w-fit mx-auto px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 ${
                      isSpeakingTelugu
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-rose-100/50 hover:bg-rose-100 text-rose-700'
                    }`}
                  >
                    <Headphones size={13} /> {isSpeakingTelugu ? '⏹ ఆపు' : '🎵 తెలుగు లో పాడు — Female Voice'}
                  </button>
                </div>
              )}

              {msg.map_commands && msg.map_commands.length > 0 && (
                <div className="mt-4 flex gap-3 overflow-x-auto no-scrollbar py-2 w-full">
                  {msg.map_commands.map((cmd, idx) => (
                    <button
                      key={idx}
                      onClick={() => onFlyTo(cmd.points?.[0] || cmd.center || [13.6833, 79.3474], cmd.zoom || 15, cmd.id || 'node', cmd.label || 'Scan')}
                      className="px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-md hover:border-indigo-400 hover:text-indigo-600 active:scale-95 whitespace-nowrap"
                    >
                      <Navigation size={14} /> {cmd.label ? String(cmd.label).toUpperCase() : 'GRID SCAN'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {messages.length === 1 && (
            <div className="mt-8 grid grid-cols-2 gap-3 animate-fade-in-up">
              {[
                { icon: <Activity size={16} />, label: "Live Wait Times", q: "What is the current darshan wait time?" },
                { icon: <MapPin size={16} />, label: "How to Reach", q: "How do I reach the temple from the railway station?" },
                { icon: <Box size={16} />, label: "Prasadam Info", q: "Where can I get prasadam and what are the timings?" },
                { icon: <BookOpen size={16} />, label: "Temple History", q: "Tell me the history and significance of this temple." },
                { icon: <PlayCircle size={16} />, label: "Sacred Audio", q: "Play the sacred audio for this temple." },
                { icon: <CheckCircle size={16} />, label: "Do's & Don'ts", q: "What are the rules, dress code, and do's and don'ts here?" }
              ].map((sug, i) => (
                <button key={i} onClick={() => { setInput(sug.q); handleSubmitExternal(`${sug.q} [LANGUAGE:${selectedLang.toUpperCase()}]`); }} className="bg-white/60 hover:bg-white border border-slate-200 hover:border-indigo-300 p-4 rounded-2xl flex flex-col items-center gap-3 text-center transition-all shadow-sm hover:shadow-md group">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full group-hover:scale-110 transition-transform">{sug.icon}</div>
                  <span className="text-xs font-bold text-slate-700">{sug.label}</span>
                </button>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="p-5 bg-white border border-slate-100 rounded-[2.5rem] rounded-tl-none w-64 shadow-lg ml-0 mr-auto mt-2 flex flex-col gap-3 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-50/50 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
              <div className="flex items-center gap-2 mb-1">
                <Bot size={14} className="text-indigo-400 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">AI is thinking</span>
              </div>
              <div className="h-2 w-3/4 bg-slate-100 rounded-full" />
              <div className="h-2 w-full bg-slate-100 rounded-full" />
              <div className="h-2 w-1/2 bg-slate-100 rounded-full" />
            </div>
          )}
        </div>

        {/* QUICK REPLIES */}
        {!isLoading && messages.length > 0 && messages[messages.length - 1].role === 'bot' && !messages[messages.length - 1].meta?.streaming && (
          <div className="px-6 pb-2 pt-4 bg-slate-50/20 flex gap-2 overflow-x-auto no-scrollbar relative z-20">
            <button
              onClick={() => {
                const defaultName = currentIntel?.name || sector;
                setInput(defaultName);
                setDarshanMode(true);
                setTimeout(() => {
                  try { inputRef.current && inputRef.current.focus(); } catch (e) {}
                }, 50);
              }}
              className="px-4 py-2 bg-white border border-indigo-100 text-indigo-700 text-[11px] font-bold rounded-xl whitespace-nowrap shadow-sm hover:bg-indigo-50 hover:border-indigo-300 transition-all active:scale-95"
            >
              Darshan Times
            </button>
            {(() => {
              const defaultReps = QUICK_REPLIES[sector] || DEFAULT_QUICK_REPLIES;
              let sugs = [];
              const lastMsg = messages[messages.length - 1];
              if (messages.length > 1 && lastMsg && lastMsg.role === 'bot' && lastMsg.content) {
                const txt = lastMsg.content.toLowerCase();
                if (txt.includes('time') || txt.includes('hour')) sugs.push('Is it crowded right now?', 'Best time to visit?');
                if (txt.includes('prasadam') || txt.includes('food')) sugs.push('Where is the annadanam complex?', 'Cost of laddu?');
                if (txt.includes('ticket') || txt.includes('darshan')) sugs.push('Can I book tickets online?', 'Are free darshan lines open?');
                if (txt.includes('history') || txt.includes('built')) sugs.push('Who built this temple?', 'Any local legends?');
              }
              for (let r of defaultReps) {
                if (sugs.length >= 3) break;
                if (!sugs.includes(r)) sugs.push(r);
              }
              return sugs.slice(0, 3).map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInput(reply);
                    handleSubmitExternal(`${reply} [LANGUAGE:${selectedLang.toUpperCase()}]`);
                  }}
                  className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold rounded-xl whitespace-nowrap shadow-sm hover:bg-indigo-100 hover:border-indigo-300 transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <MessageSquareText size={12} className="text-indigo-400" /> {reply}
                </button>
              ));
            })()}
          </div>
        )}

        

        {/* INPUT */}
        <div className="p-4 bg-white border-t border-slate-100 shrink-0">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <div className="flex-1 flex gap-2 bg-slate-50 border border-slate-200 rounded-[2rem] p-2 focus-within:bg-white focus-within:border-indigo-400 focus-within:shadow-lg transition-all">
              <button 
                type="button" 
                onClick={handleLocate} 
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  locationStatus === 'searching' ? 'bg-indigo-600 text-white animate-pulse shadow-lg ring-4 ring-indigo-500/20' :
                  locationStatus === 'found' ? 'bg-emerald-500 text-white shadow-lg' :
                  locationStatus === 'error' ? 'bg-rose-500 text-white' :
                  'bg-white text-slate-400 border border-slate-100 hover:text-indigo-600 shadow-sm active:scale-90'
                }`}
                title="Find My Position"
              >
                {locationStatus === 'searching' ? <Zap size={20} className="animate-spin" /> : <MapPin size={20} />}
              </button>
              <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={darshanMode ? 'Type temple name and press Enter for Darshan times...' : 'Enter Divine Command...'} className="flex-1 bg-transparent border-none px-3 text-[14px] font-bold text-slate-900 outline-none" />
              <button
                type="button"
                onMouseEnter={() => setMicHover(true)}
                onMouseLeave={() => setMicHover(false)}
                onClick={() => {
                  if (!hasSpeechSupport) {
                    console.debug('[DIAG] Mic button pressed but SpeechRecognition unavailable');
                    alert('Voice input is not supported in this browser. Please use the typed input or open the chat on a Chromium browser.');
                    return;
                  }
                  if (isListening) stopListening(); else startListening();
                }}
                title={hasSpeechSupport ? (isListening ? 'Stop listening' : 'Start voice input') : 'Voice not supported'}
                aria-disabled={!hasSpeechSupport}
                style={{ zIndex: 50001, pointerEvents: 'auto' }}
                className={`w-10 h-10 rounded-xl transition-transform duration-150 ${hasSpeechSupport ? (isListening ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/40 ring-4 ring-rose-500/20 scale-110' : `bg-white border border-slate-100 text-slate-400 ${micHover ? 'scale-105 shadow-2xl ring-2 ring-indigo-200' : 'hover:scale-105 cursor-pointer'}`) : 'bg-white text-slate-300 border border-slate-200 cursor-not-allowed'} flex items-center justify-center shadow-sm`}
              ><Mic size={20} className={isListening ? 'animate-pulse' : ''} /></button>
              <div style={{ width: 6 }} />
            </div>
            <button type="submit" disabled={isLoading || !input.trim()} className="w-12 h-12 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 active:scale-95 transition-all"><Send size={24} /></button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AiChatbot;
