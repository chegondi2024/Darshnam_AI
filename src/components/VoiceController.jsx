import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Mic, MicOff, Zap, Volume2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { transcribeAudio, synthesizeSpeech, getDevotionalResponse } from '../services/voiceService';

const VoiceController = ({ onCommand, liveData, onOpenPassport }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [detectedIntent, setDetectedIntent] = useState(null);
  const [error, setError] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [config, setConfig] = useState(null);
  const [audioSettings, setAudioSettings] = useState({ noiseSuppression: true, echoCancellation: true, autoGainControl: true, highPassFreq: 80 });
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const isListeningRef = useRef(false);
  const recognitionRef = useRef(null);
  const recognitionStartedRef = useRef(false);
  const recognitionStartingRef = useRef(false);
  const [playPrompt, setPlayPrompt] = useState(null); // { candidates: [urls], title }
  const [debugMode, setDebugMode] = useState(false);
  const [lastAudioError, setLastAudioError] = useState(null);
  const [forceLocal, setForceLocal] = useState(false);

  useEffect(() => {
    const check = () => setDebugMode(localStorage.getItem('darshan_siri_debug') === '1');
    check();
    const onStorage = (e) => { if (e.key === 'darshan_siri_debug') check(); };
    window.addEventListener('storage', onStorage);
    // local-only voice toggle
    const localOnly = localStorage.getItem('darshan_voice_local') === '1';
    setForceLocal(localOnly);
    const onStorage2 = (e) => { if (e.key === 'darshan_voice_local') setForceLocal(localStorage.getItem('darshan_voice_local') === '1'); };
    window.addEventListener('storage', onStorage2);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Listen for global stop event to release mic when other components start recognition
  useEffect(() => {
    const onGlobalStop = () => {
      try {
        if (debugMode) console.debug('[VOICE] onGlobalStop received — stopping local listener');
        stopListening();
      } catch (e) { /* ignore */ }
    };
    window.addEventListener('darshan:stop-voice', onGlobalStop);
    return () => window.removeEventListener('darshan:stop-voice', onGlobalStop);
  }, []);

  useEffect(() => {
    fetch('/api/voice/config')
      .then(res => res.json())
      .then(data => setConfig(data))
      .catch(err => console.error('[VOICE] Config Load Failed:', err));
    // load audio settings from localStorage
    try {
      const raw = localStorage.getItem('darshan_audio_settings');
      if (raw) {
        const parsed = JSON.parse(raw);
        setAudioSettings(s => ({ ...s, ...parsed }));
      }
    } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'darshan_audio_settings') {
        try { const parsed = JSON.parse(localStorage.getItem('darshan_audio_settings') || '{}'); setAudioSettings(s => ({ ...s, ...parsed })); } catch (e) {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const handleRemoteTrigger = () => {
      if (!isListening && !isProcessing) {
        startListening();
      }
    };
    window.addEventListener('darshan:trigger-voice', handleRemoteTrigger);
    return () => window.removeEventListener('darshan:trigger-voice', handleRemoteTrigger);
  }, [isListening, isProcessing]);

  // Siri-style Waveform Animation
  const startWaveform = (stream) => {
    if (!canvasRef.current) return;
    
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContextRef.current.createMediaStreamSource(stream);
    // gentle high-pass filter to reduce low-frequency handling noise
    const hpFilter = audioContextRef.current.createBiquadFilter();
    hpFilter.type = 'highpass';
  hpFilter.frequency.value = (audioSettings && audioSettings.highPassFreq) ? audioSettings.highPassFreq : 80;
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 256;
    source.connect(hpFilter);
    hpFilter.connect(analyserRef.current);

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Draw multiple layers of circles — blue/purple when listening, emerald/teal when speaking
      const speaking = isSpeakingRef.current;
      const colors = speaking
        ? ['rgba(16, 185, 129, 0.6)', 'rgba(20, 184, 166, 0.5)', 'rgba(52, 211, 153, 0.4)']
        : ['rgba(59, 130, 246, 0.5)', 'rgba(168, 85, 247, 0.5)', 'rgba(236, 72, 153, 0.5)'];

      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.strokeStyle = colors[j];
        ctx.lineWidth = speaking ? 3 : 2;
        
        for (let i = 0; i < bufferLength; i++) {
          const barHeight = dataArray[i] * (speaking ? 0.7 + j * 0.25 : 0.5 + j * 0.2);
          const angle = (i / bufferLength) * Math.PI * 2;
          const radius = (speaking ? 50 : 40) + barHeight * 0.2;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    };
    draw();
  };

  const stopWaveform = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
  };

  // Ref to track speaking state inside canvas draw loop (closure-safe)
  const isSpeakingRef = useRef(false);

  const speakResponse = useCallback((text, intentLabel) => {
    setIsSpeaking(true);
    isSpeakingRef.current = true;
    if (intentLabel) setDetectedIntent(intentLabel);
    synthesizeSpeech(text);
    // Estimate speech duration: ~80ms per char, min 1.5s, max 10s
    const duration = Math.min(10000, Math.max(1500, text.length * 80));
    setTimeout(() => {
      setIsSpeaking(false);
      isSpeakingRef.current = false;
      setTimeout(() => setDetectedIntent(null), 800);
    }, duration);
  }, []);

  const handleVoiceCommand = useCallback(async (text) => {
    setTranscript(text);
    const t = text.toLowerCase();

    // 0. GRID STATUS — read out the live grid narrative without opening chat
    if (/grid status|what.*(status|happening|wait time)|how.*crowd|darshan.*wait|tell me.*grid|current status/i.test(t)) {
      const narrative = liveData?.ai_grid_narrative || liveData?.mantra
        ? `${liveData.mantra}. ${liveData.ai_grid_narrative || 'Grid is stable. All mission hubs reporting normal flow.'}`
        : 'Sacred grid is online. All pilgrimage hubs reporting optimal readiness.';
      speakResponse(narrative, '🛰️ GRID STATUS');
      setTranscript(text);
      return;
    }

    // 0b. OPEN PASSPORT — navigate to Pilgrim Passport by voice
    if (/passport|my profile|my history|my visits|show.*passport|open passport|pilgrimage.*record/i.test(t)) {
      speakResponse('Opening your sacred mission passport. Your pilgrimage chronicles await.', '🪪 PASSPORT');
      setTranscript(text);
      if (onOpenPassport) onOpenPassport();
      setTimeout(() => stopListening(), 1200);
      return;
    }

    // 0c. PLAY SACRED AUDIO — supports English + Telugu + Hindi + transliterated requests
    // Telugu: వినిపించు = "play/make me hear", సుప్రభాతం = suprabhatam, స్తోత్రం = stotram
    // 0c. PLAY SACRED AUDIO — supports English + Telugu + Hindi + transliterated requests
    const isPlayIntent = (
      /play.*suprabhatam|play.*chant|play.*prayer|play.*music|play.*bhajan|play.*stotram|play.*lalitha|start.*audio|sacred.*audio|vinipinchu|suprabhatam.*vinipi/i.test(t) ||
      /\bsuprabhatam\b|\bsuprabhatham\b|\bsuprabhaatam\b|\bsuprabhat\b/i.test(t) ||
      /వినిపించు|సుప్రభాతం|భజన|స్తోత్రం|కీర్తన|పాడు|ప్లే|ఆడియో/.test(text) ||
      /\u0C35\u0C3F\u0C28\u0C3F\u0C2A\u0C3F\u0C02\u0C1A\u0C41/.test(text) ||
      /bajao|sunao|chalao|gao.*bhajan|play.*mantra|shiva.*tandav|tandav|shiv?t?a.*tandava/i.test(t)
    );
    if (isPlayIntent) {
      // Detect which stotram/hub from the query for a personalised response
      const isTirupati = /venkat|venkateswara|వేంకటేశ్వర|tirupati|suprabhatam|suprabhatham|సుప్రభాతం/i.test(text);
      const isVijayawada = /lalitha|విజయవాడ|vijayawada|kanaka|durga/i.test(text);
      const isShiva = /shiva|tandav|tandava|shiv?t?a/i.test(text);
      const hubName = isTirupati ? 'Venkateswara Suprabhatam'
        : isVijayawada ? 'Lalitha Sahasranamam'
        : isShiva ? 'Shiva Tandava'
        : 'sacred stotram';
      const teluguConfirm = /వినిపించు|సుప్రభాతం/.test(text);
      const responseMsg = teluguConfirm
        ? `${hubName} ప్రారంభిస్తున్నాను. మీ భక్తి ప్రయాణానికి శుభాకాంక్షలు.`
        : `Initiating ${hubName} for your active pilgrimage hub. May this divine melody bless your journey.`;
      speakResponse(responseMsg, '🎵 SACRED AUDIO');
      setTranscript(text);
      // signal any players
      window.dispatchEvent(new CustomEvent('darshan:play-audio'));
      // Prepare candidate URLs (try encoded and unencoded variants)
      const rawPath = isShiva ? '/audio/Shiva Tandava.mp3' : (isVijayawada ? '/audio/Lalitha Sahasranamam.mp3' : '/audio/Venkateswara Suprabhatam.mp3');
      const encodedPath = rawPath.split('/').map(p => encodeURIComponent(p)).join('/');
      const candidates = [rawPath, encodedPath];
      setPlayPrompt({ candidates, title: hubName });
      // Try autoplay once; if blocked, the Play button will remain for user gesture
      try {
        const audioEl = audioRef.current || new Audio();
        audioEl.volume = 1.0;
        audioEl.src = candidates[0];
        audioRef.current = audioEl;
        audioEl.play().catch(err => {
          console.warn('[VoiceController] Autoplay attempt failed', err);
          setLastAudioError(String(err));
          // keep playPrompt visible so user can tap to enable audio
        });
      } catch (e) {
        console.warn('Siri audio autoplay failed', e);
        setLastAudioError(String(e));
        // keep playPrompt visible
      }
      // still notify app-level handlers but do NOT open chat
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // 0d. EMERGENCY ALERT — voice SOS
    if (/emergency|sos|help me|medical|ambulance|i need help/i.test(t)) {
      speakResponse('Emergency protocol activated. Please remain calm. Alerting nearest support team. Proceed to the emergency assembly point.', '🆘 EMERGENCY');
      setTranscript(text);
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // 1. Check for Devotional Chants
    const devotionalMsg = getDevotionalResponse(t);
    if (devotionalMsg) {
      speakResponse(devotionalMsg, '🕉️ DEVOTIONAL');
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // 1a. PILGRIM AI ASSISTANT — Queue/Wait Time Advisor
    if (/wait.*time|queue|crowd|should i go|how much time|darshan time|rush|is it crowded|how long/i.test(t)) {
      speakResponse('Checking live crowd telemetry. Let me analyze the current queue pressure and give you a smart recommendation.', '⏱️ QUEUE ADVISOR');
      setTranscript(text);
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // 1b. PILGRIM AI ASSISTANT — Smart Facility Finder
    if (/shoe|locker|baggage|luggage|toilet|washroom|bathroom|restroom|prasadam|laddu|food|eat|hungry|annadanam|cloak/i.test(t)) {
      speakResponse('Locating the nearest sacred facility for you. Check the map for directions.', '📍 FACILITY FINDER');
      setTranscript(text);
      onCommand({ type: 'QUERY_AI', query: `[ASK_FACILITY] ${text}` });
      return;
    }

    // 1c. FIND PARKING — voice shortcut for parking info
    if (/parking|park my|vehicle.*park|car.*park|where.*park|two wheeler|bike park|गाड़ी.*पार्क|पार्किंग|వాహనం.*పార్క్|పార్కింగ్/i.test(t)) {
      speakResponse('Scanning nearest parking zones for your pilgrimage hub. Check the map for vehicle parking locations and availability.', '🅿️ PARKING FINDER');
      setTranscript(text);
      onCommand({ type: 'QUERY_AI', query: `[ASK_FACILITY] Where is the nearest parking? ${text}` });
      return;
    }

    // 1d. OPEN LOGS — open Spiritual Tracker or Ritual Logs by voice
    if (/open.*log|show.*log|my log|my diary|open.*diary|spiritual.*tracker|open.*tracker|show.*tracker|sadhana|open.*ritual|show.*ritual|నా డైరీ|లాగ్స్|ट्रैकर|डायरी|मेरा लॉग/i.test(t)) {
      speakResponse('Opening your spiritual tracker. Your sacred journey milestones and ritual logs are ready.', '📖 SPIRITUAL TRACKER');
      setTranscript(text);
      // Dispatch event to open the Spiritual Tracker in the parent App
      window.dispatchEvent(new CustomEvent('darshan:open-tracker'));
      return;
    }

    // 1e. DEEP HISTORY — dedicated temple mythology & history query
    if (/history|story|mythology|origin|sthala purana|ancient|who built|when was.*built|temple.*story|legend|इतिहास|कहानी|कथा|చరిత్ర|కథ|పురాణం/i.test(t)) {
      speakResponse('Accessing the ancient chronicles and sacred lore for your active pilgrimage hub. Opening deep history in the mission chat.', '📜 DEEP HISTORY');
      setTranscript(text);
      onCommand({ type: 'QUERY_AI', query: `[DEEP_HISTORY] Tell me the complete mythological history, origin story (Sthala Purana), founding legends, architectural significance, and cultural heritage of this temple. ${text}` });
      return;
    }

    // 1f. FIND TEMPLE — locate temple on map, speak details, open AI history panel
    if (/find.*temple|show.*temple|where.*temple|locate.*temple|temple\s+in|temple\s+at|temple\s+near|temple\s+of|search.*temple|temple.*location|గుడి|మందిరం|ఆలయం|go to.*temple|take me to.*temple/i.test(t)) {
      const TEMPLE_KB = [
        { keys: ['tirupati','venkateswara','tirumala','venkatesh'], name: 'Tirumala Venkateswara Temple', sector: 'tirupati', coords: [13.6833, 79.3474], zoom: 15,
          spoken: 'Tirumala Venkateswara Temple stands atop the seven sacred hills of Tirumala in Andhra Pradesh. Dedicated to Lord Venkateswara, it is the world\'s richest temple with over 60 thousand pilgrims daily. First mentioned in 300 A D, it is home to the famous G I tagged Tirupati Laddu prasadam. I have located it on the sacred map and opened full details in the mission chat.' },
        { keys: ['vijayawada','kanaka','kanaka durga','durga','indrakeeladri'], name: 'Kanaka Durga Temple, Vijayawada', sector: 'vijayawada', coords: [16.5150, 80.6050], zoom: 16,
          spoken: 'Kanaka Durga Temple sits on Indrakeeladri hill on the banks of the Krishna River in Vijayawada, Andhra Pradesh. Adi Shankaracharya installed the sacred Sri Chakra here in the 8th century. During Navratri, the goddess is adorned in nine divine Alankarams representing different forms of Shakti. Map location is now open with full history in the chat.' },
        { keys: ['srisailam','mallikarjuna','bhramaramba'], name: 'Mallikarjuna Swamy Temple, Srisailam', sector: 'srisailam', coords: [16.0740, 78.8680], zoom: 15,
          spoken: 'Mallikarjuna Swamy Temple at Srisailam is one of the twelve Jyotirlingas and eighteen Shakti Peethas, deep in the Nallamala forest of Andhra Pradesh. Built by the Satavahana kings in the 2nd century, Chhatrapati Shivaji Maharaj visited and built the North Gopuram in 1667. The Pathala Ganga at the hill base is a sacred dip spot. Map and full history are now open.' },
        { keys: ['simhachalam','narasimha swamy'], name: 'Simhachalam Temple', sector: 'simhachalam', coords: [17.7665, 83.2505], zoom: 16,
          spoken: 'Simhachalam Varahalakshminarasimha Temple near Visakhapatnam is dedicated to Lord Narasimha in his unique Varaha Narasimha form. The idol is covered with sandalwood paste for 364 days of the year, revealed only on Akshaya Tritiya. The 11th century Kalinga architecture features intricate stone carvings. Map location and details are now open.' },
        { keys: ['annavaram','satyanarayana'], name: 'Annavaram Temple', sector: 'annavaram', coords: [17.281, 82.396], zoom: 16,
          spoken: 'Veera Venkata Satyanarayana Temple at Annavaram sits on Ratnagiri hill beside the Pampa River in East Godavari, Andhra Pradesh. One of the most visited Vishnu temples in Andhra, it is famous for Satyanarayana Puja and the grand Kalyanotsavam festival. Map and pilgrimage details are now open.' },
        { keys: ['sabarimala','ayyappa'], name: 'Sabarimala Ayyappa Temple', sector: 'sabarimala', coords: [9.4333, 77.0833], zoom: 15,
          spoken: 'Sabarimala Ayyappa Temple is nestled in the Western Ghats of Kerala at 1260 meters elevation and is accessible only on foot. Dedicated to Lord Ayyappa, it attracts over 40 million pilgrims annually, making it one of the largest religious gatherings in the world. The mandalam season runs November to January. Map location is now open.' },
        { keys: ['madurai','meenakshi'], name: 'Meenakshi Amman Temple, Madurai', sector: 'madurai_meenakshi', coords: [9.9195, 78.1193], zoom: 16,
          spoken: 'Meenakshi Amman Temple in Madurai, Tamil Nadu is a 2500 year old shrine dedicated to Goddess Meenakshi and Lord Sundareshwar. Its 14 towering gopurams covered with thousands of colorful sculptures dominate the city skyline. The tallest southern tower rises nearly 52 meters. Map and full history are now open.' },
        { keys: ['varanasi','kashi','vishwanath','banaras'], name: 'Kashi Vishwanath Temple, Varanasi', sector: 'varanasi_kashi', coords: [25.3109, 83.0107], zoom: 16,
          spoken: 'Kashi Vishwanath Temple stands on the western bank of the sacred Ganga in Varanasi, one of the world\'s oldest living cities. It houses one of the twelve Jyotirlingas of Lord Shiva. Maharani Ahilyabai Holkar built the current structure in 1780, later gilded with gold by Maharaja Ranjit Singh. Map is now open.' },
        { keys: ['puri','jagannath'], name: 'Jagannath Temple, Puri', sector: 'puri_jagannath', coords: [19.8049, 85.8179], zoom: 16,
          spoken: 'Jagannath Temple in Puri, Odisha is dedicated to Lord Jagannath, a form of Vishnu. Its wooden deities are ceremoniously replaced every 12 to 19 years. The annual Rath Yatra chariot festival draws millions of pilgrims. Uniquely, the temple flag always flaps opposite to the wind direction. Map location is now open.' },
        { keys: ['kedarnath'], name: 'Kedarnath Temple, Uttarakhand', sector: 'kedarnath', coords: [30.7352, 79.0669], zoom: 15,
          spoken: 'Kedarnath Temple in Uttarakhand stands at 3583 meters and is one of the twelve Jyotirlingas and a sacred Char Dham site. Built with interlocking stone slabs without mortar, it survived the devastating 2013 floods. The temple is accessible only by a 16 kilometer trek from Gaurikund. Map is now open.' },
        { keys: ['badrinath'], name: 'Badrinath Temple, Uttarakhand', sector: 'badrinath', coords: [30.7433, 79.4938], zoom: 15,
          spoken: 'Badrinath Temple is one of the four Char Dhams dedicated to Lord Vishnu, situated at 3133 meters in the Garhwal Himalayas. It remains open only six months a year due to heavy snowfall. Adi Shankaracharya re-established worship here in the 8th century. Map location and pilgrimage info are now open.' },
        { keys: ['somnath'], name: 'Somnath Jyotirlinga Temple', sector: 'somnath', coords: [20.8880, 70.4010], zoom: 15,
          spoken: 'Somnath Temple in Gujarat is the first and most sacred of the twelve Jyotirlingas of Lord Shiva, standing on the shores of the Arabian Sea. Destroyed and rebuilt seventeen times across history, the current temple was consecrated after Indian independence in 1951. Map is now open.' },
        { keys: ['dwarka tirumala','dwaraka tirumala','chinna tirupati','bhimeswaraswamy','lakshmi narasimha swamy','west godavari'], name: 'Sri Lakshmi Narasimha Swamy Temple, Dwarka Tirumala', coords: [17.0116, 81.1578], zoom: 16,
          spoken: 'Sri Lakshmi Narasimha Swamy Temple at Dwarka Tirumala, also called Chinna Tirupati or Little Tirupati, is located in West Godavari district, Andhra Pradesh. The presiding deity is Lord Lakshmi Narasimha, the man-lion avatar of Vishnu. The temple is famous for the Pushkaram festival on the Godavari River and its scenic forest surroundings. Map location is now pinned and full details are open in the mission chat.' },
        { keys: ['shirdi','sai baba'], name: 'Shirdi Sai Baba Temple', coords: [19.7697, 74.4760], zoom: 16,
          spoken: 'Shirdi Sai Baba Temple in Maharashtra enshrines the samadhi of Sai Baba, revered equally by Hindus and Muslims. Built in 1922, it attracts around 25 thousand pilgrims daily. Sai Baba\'s teachings center on love, forgiveness, and devotion across all faiths. Map location and details are now open.' },
        { keys: ['rameswaram','ramanathaswamy'], name: 'Ramanathaswamy Temple, Rameswaram', coords: [9.2881, 79.3174], zoom: 16,
          spoken: 'Ramanathaswamy Temple at Rameswaram, Tamil Nadu is one of the twelve Jyotirlingas and a Char Dham site. Its 197 meter Kothandaramaswamy corridor with 1212 ornate pillars is the longest temple corridor in India. Legend says Lord Rama worshipped Shiva here before crossing to Lanka. Map is now open.' },
        { keys: ['guruvayur','guruvayurappan'], name: 'Guruvayur Sri Krishna Temple, Kerala', coords: [10.5937, 76.0399], zoom: 16,
          spoken: 'Guruvayur Sri Krishna Temple in Kerala houses the deity Guruvayurappan in his four-armed Vishnu form and is one of the most sacred temples in South India. Entry is restricted to Hindus only. The nearby Punnathur Kotta elephant sanctuary is world famous. Map and details are now open.' },
        { keys: ['amarnath'], name: 'Amarnath Cave Temple, Kashmir', coords: [34.2130, 75.5000], zoom: 14,
          spoken: 'Amarnath Cave Temple in Kashmir at 3888 meters elevation enshrines a naturally formed ice Shivalinga that waxes and wanes with the lunar cycle. The annual Amarnath Yatra attracts 300 to 600 thousand pilgrims between June and August via the Baltal and Pahalgam routes. Map location is now open.' },
        { keys: ['vaishno devi','vaishnodevi'], name: 'Vaishno Devi Temple, Jammu', coords: [32.9950, 74.9520], zoom: 15,
          spoken: 'Vaishno Devi cave shrine in the Trikuta Mountains of Jammu is dedicated to Goddess Vaishno Devi and welcomes over 8 million pilgrims annually. The 13 kilometer trek from Katra passes through Adhkuwari and the sacred Ban Ganga stream. Map location and trekking details are now open.' },
        { keys: ['brihadeeswara','brihadisvara','big temple','thanjavur'], name: 'Brihadeeswara Temple, Thanjavur', coords: [10.7825, 79.1317], zoom: 16,
          spoken: 'Brihadeeswara Temple in Thanjavur is a UNESCO World Heritage Site built by Chola king Raja Raja Chola in 1010 A D. The 66 meter vimana tower carved from a single granite block casts no shadow at noon. It is the tallest temple in India and a masterpiece of Dravidian architecture. Map and heritage details are now open.' },
        { keys: ['chidambaram','nataraja'], name: 'Nataraja Temple, Chidambaram', coords: [11.3994, 79.6937], zoom: 16,
          spoken: 'Nataraja Temple at Chidambaram, Tamil Nadu is one of the five sacred Shaiva temples representing the cosmic element of space. Lord Shiva is worshipped here as Nataraja, the cosmic dancer. The golden roof of the Chit Sabha contains 21600 golden tiles symbolizing 21600 breaths taken each day. Map is now open.' },
      ];
      const locMatch = text.match(/(?:find\s+(?:the\s+)?temple\s+(?:in|at|near|of)\s+|show\s+(?:the\s+)?temple\s+(?:in|at|near)?\s*|locate\s+(?:the\s+)?temple\s+(?:in|at)?\s*|where\s+(?:is\s+)?(?:the\s+)?temple\s+(?:in|at)?\s*|temple\s+(?:in|at|near|of)\s+|go\s+to\s+(?:the\s+)?(?:temple\s+(?:in|at|near|of)?\s*)?)(.+)/i);
      const location = locMatch ? locMatch[1].trim() : text.replace(/find.*temple|show.*temple|where.*temple|locate.*temple|go to|take me to|temple/gi, '').trim();
      const foundTemple = TEMPLE_KB.find(entry => entry.keys.some(k => t.includes(k)));
      if (foundTemple) {
        speakResponse(foundTemple.spoken, '🛕 TEMPLE KNOWLEDGE');
      } else {
        speakResponse(`Searching for ${location || 'the temple'} on the sacred map. Opening historical details in the mission chat.`, '🗺️ TEMPLE FINDER');
      }
      onCommand({ type: 'FIND_TEMPLE', query: text, temple: foundTemple || null });
      return;
    }

    // 2. Check for Navigation/Hub Focus Intent (Flexible)
    const isNav = (
      /route to|navigate to|go to|take (?:me )?to|show (?:me )?route to|open|hub|focus on|view|show.*map|on the map|map.*show|locate/i.test(t) ||
      /ఓపెన్|చూపించు|తీసుకెళ్ళు|వెళ్ళు|మ్యాప్/i.test(t) ||
      /kholo|dikhao|le chalo|jao|map/i.test(t) ||
      /காட்டு|வழி|செல்|வரைபடம்/i.test(t) || // Tamil
      /ತೋರಿಸು|ಹೋಗು|ಮ್ಯಾಪ್|ದಾರಿಯನ್ನು/i.test(t) // Kannada
    );
    if (isNav) {
        // Try to match a specific known hub/sub-location so we can actually open the map
        const NAV_HUBS = [
          { regex: /dwaraka tirumala|dwarka tirumala|chinna tirupati/i, sector: 'tirupati', coords: [17.0116, 81.1578], zoom: 16, name: 'Dwaraka Tirumala', canonical: 'dwaraka_tirumala' },
          { regex: /pac[- ]?5|pac5|pac five/i,          sector: 'tirupati',          coords: [13.6870, 79.3450], zoom: 17, name: 'PAC-5 Hub',                    canonical: 'pac5' },
          { regex: /tirupati|tirumala|venkateswara/i,    sector: 'tirupati',          coords: [13.6833, 79.3474], zoom: 15, name: 'Tirupati Srivari Temple',       canonical: 'tirupati' },
          { regex: /vijayawada|kanaka|durga/i,           sector: 'vijayawada',        coords: [16.5150, 80.6050], zoom: 15, name: 'Vijayawada Durga Temple',       canonical: 'vijayawada' },
          { regex: /srisailam|mallikarjuna/i,            sector: 'srisailam',         coords: [16.0740, 78.8680], zoom: 14, name: 'Srisailam Mallikarjuna',        canonical: 'srisailam' },
          { regex: /simhachalam|narasimha/i,             sector: 'simhachalam',       coords: [17.7665, 83.2505], zoom: 15, name: 'Simhachalam Temple',            canonical: 'simhachalam' },
          { regex: /annavaram|satyanarayana/i,           sector: 'annavaram',         coords: [17.2810, 82.3960], zoom: 15, name: 'Annavaram Temple',              canonical: 'annavaram' },
          { regex: /sabarimala|ayyappa/i,                sector: 'sabarimala',        coords: [9.4346, 77.0814],  zoom: 14, name: 'Sabarimala Ayyappa Temple',    canonical: 'sabarimala' },
          { regex: /madurai|meenakshi/i,                 sector: 'madurai_meenakshi', coords: [9.9195, 78.1193],  zoom: 15, name: 'Meenakshi Amman Temple',       canonical: 'madurai_meenakshi' },
          { regex: /varanasi|kashi|vishwanath/i,         sector: 'varanasi_kashi',    coords: [25.3109, 83.0107], zoom: 15, name: 'Kashi Vishwanath Temple',      canonical: 'varanasi_kashi' },
          { regex: /puri|jagannath/i,                    sector: 'puri_jagannath',    coords: [19.8049, 85.8179], zoom: 15, name: 'Jagannath Temple',              canonical: 'puri_jagannath' },
          { regex: /kedarnath/i,                         sector: 'kedarnath',         coords: [30.7352, 79.0669], zoom: 14, name: 'Kedarnath Temple',              canonical: 'kedarnath' },
          { regex: /badrinath/i,                         sector: 'badrinath',         coords: [30.7433, 79.4938], zoom: 14, name: 'Badrinath Temple',              canonical: 'badrinath' },
          { regex: /somnath/i,                           sector: 'somnath',           coords: [20.8880, 70.4010], zoom: 14, name: 'Somnath Jyotirlinga',           canonical: 'somnath' },
        ];
        const matched = NAV_HUBS.find(h => h.regex.test(t));

        const isTelugu = /[\u0C00-\u0C7F]/.test(t) || t.includes('telugu');
        const isHindi  = /[\u0900-\u097F]/.test(t) || t.includes('hindi');
        const isTamil = /[\u0B80-\u0BFF]/.test(t) || t.includes('tamil');
        const isKannada = /[\u0C80-\u0CFF]/.test(t) || t.includes('kannada');

        if (matched) {
          let feedback = `🗺️ Opening ${matched.name} on the sacred map.`;
          if (isTelugu) feedback = `🗺️ ${matched.name} మ్యాప్‌లో తెరుస్తున్నాను.`;
          if (isHindi)  feedback = `🗺️ ${matched.name} मानचित्र पर खोल रहा हूं।`;
          if (isTamil)  feedback = `🗺️ புனித வரைபடத்தில் ${matched.name} திறக்கப்படுகிறது.`;
          if (isKannada) feedback = `🗺️ ಪವಿತ್ರ ನಕ್ಷೆಯಲ್ಲಿ ${matched.name} ತೆರೆಯಲಾಗುತ್ತಿದೆ.`;
          speakResponse(feedback, '🗺️ NAVIGATION');
          onCommand({ type: 'FLY_TO', sector: matched.sector, coords: matched.coords, zoom: matched.zoom, name: matched.name, canonical: matched.canonical });
          return;
        }

        // No specific place matched — fall through to AI with a spoken acknowledgement
        let feedback = "Optimizing grid focus. Accessing hub intelligence.";
        if (isTelugu) feedback = "గ్రిడ్ ఫోకస్‌ని ఆప్టిమైజ్ చేస్తున్నాను. హబ్ ఇంటెలిజెన్స్‌ని యాక్సెస్ చేస్తున్నాను.";
        if (isHindi)  feedback = "ग्रिड फोकस को अनुकूलित कर रहा हूं। हब इंटेलिजेंस एक्सेस कर रहा हूं।";
        if (isTamil)  feedback = "கிரிட் கவனம் உகந்ததாக்கப்படுகிறது. தகவல்கள் பெறப்படுகின்றன.";
        if (isKannada) feedback = "ಗ್ರಿಡ್ ಗಮನವನ್ನು ಅತ್ಯುತ್ತಮಗೊಳಿಸಲಾಗುತ್ತಿದೆ. ಮಾಹಿತಿ ಪಡೆಯಲಾಗುತ್ತಿದೆ.";
        speakResponse(feedback, '🗺️ NAVIGATION');
        onCommand({ type: 'QUERY_AI', query: text });
        return;
    }

    // 3. Check for specific keywords in config or fallback to AI
    let speechFeedback = "Processing your sacred query.";
    const isTelugu = /[\u0C00-\u0C7F]/.test(t) || t.includes('telugu');
    const isHindi = /[\u0900-\u097F]/.test(t) || t.includes('hindi');
    const isTamil = /[\u0B80-\u0BFF]/.test(t) || t.includes('tamil');
    const isKannada = /[\u0C80-\u0CFF]/.test(t) || t.includes('kannada');
    
    if (isTelugu) speechFeedback = "మీ అభ్యర్థనను ప్రాసెస్ చేస్తున్నాను.";
    if (isHindi) speechFeedback = "आपकी प्रार्थना पर कार्रवाई की जा रही है।";
    if (isTamil) speechFeedback = "உங்கள் கோரிக்கை செயலாக்கப்படுகிறது.";
    if (isKannada) speechFeedback = "ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ.";

    if (config) {
      const isLocalLang = config.languages.some(lang => lang.keywords.some(k => t.includes(k)));
      if (isLocalLang || config.commands.query_ai.some(k => t.startsWith(k))) {
        speakResponse(speechFeedback, '🤖 CHAT ASSISTANT');
        onCommand({ type: 'QUERY_AI', query: text });
        return;
      }
    }

    // ── Intent: Crowd / Wait status ──────────────────────────────────────────
    const isCrowdQuery = /how crowded|crowd|wait time|queue|darshan wait|waiting|how long|kitna intezaar|kitna wait|\b(crowd|queue|wait)\b/i.test(t) ||
      /ఎంత సేపు|క్రౌడ్|వేచి ఉండు/i.test(t) || /எவ்வளவு நேரம்|கூட்டம்/i.test(t) || /ಎಷ್ಟು ಸಮಯ|ಜನಸಂದಣಿ/i.test(t);
    if (isCrowdQuery) {
      let fb = '📊 Crowd data is live on the intelligence panel. I am pulling the current wait estimate now.';
      if (isTelugu) fb = '📊 క్రౌడ్ సమాచారం ఇంటెలిజెన్స్ పానెల్‌లో ఉంది. వేచి ఉండే సమయాన్ని లాగుతున్నాను.';
      if (isHindi) fb = '📊 भीड़ की जानकारी इंटेलिजेंस पैनल पर है। प्रतीक्षा समय अभी खींच रहा हूं।';
      if (isTamil) fb = '📊 கூட்ட தகவல் தகவல்களில் உள்ளது. காத்திருப்பு நேரத்தை இப்போது பெறுகிறேன்.';
      if (isKannada) fb = '📊 ಜನಸಂದಣಿ ಮಾಹಿತಿ ಇಂಟೆಲಿಜೆನ್ಸ್ ಪ್ಯಾನೆಲ್‌ನಲ್ಲಿದೆ. ಕಾಯುವ ಸಮಯ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ.';
      speakResponse(fb, '📊 CROWD INTEL');
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // ── Intent: Lost & Found ─────────────────────────────────────────────────
    const isLostFound = /lost|found|missing|recover|lost and found|item|wallet|phone|bag|లాస్ట్|కోల్పోయాను|தொலைந்தது|ಕಳೆದುಕೊಂಡಿದ್ದೇನೆ|kho gaya|khoya/i.test(t);
    if (isLostFound) {
      let fb = '🔍 Opening the AI Recovery Grid. You can upload an image of your missing item to scan the security database.';
      if (isTelugu) fb = '🔍 AI రికవరీ గ్రిడ్ తెరుస్తున్నాను. కోల్పోయిన వస్తువు చిత్రాన్ని అప్‌లోడ్ చేయండి.';
      if (isHindi) fb = '🔍 AI रिकवरी ग्रिड खोल रहा हूं। खोई हुई वस्तु की तस्वीर अपलोड करें।';
      if (isTamil) fb = '🔍 AI மீட்பு கட்டம் திறக்கிறது. தொலைந்த பொருளின் படத்தை பதிவேற்றுங்கள்.';
      if (isKannada) fb = '🔍 AI ರಿಕವರಿ ಗ್ರಿಡ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ಕಳೆದ ವಸ್ತುವಿನ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.';
      speakResponse(fb, '🔍 LOST & FOUND');
      try { window.dispatchEvent(new CustomEvent('darshan:open-lost-found')); } catch (e) {}
      return;
    }

    // ── Intent: Emergency / Medical help ─────────────────────────────────────
    const isEmergency = /emergency|ambulance|medical|doctor|hurt|accident|help me|police|fire|sos|ప్రమాదం|అంబులెన్స్|ஆபத்து|ಅಪಾಯ|madad karo|bachao/i.test(t);
    if (isEmergency) {
      let fb = '🚨 Emergency SOS activated! Medical response team is being alerted. Please remain calm and stay where you are.';
      if (isTelugu) fb = '🚨 అత్యవసర SOS! వైద్య బృందాన్ని హెచ్చరిస్తున్నాను. శాంతంగా ఉండండి.';
      if (isHindi) fb = '🚨 आपातकाल SOS! चिकित्सा दल को सूचित किया जा रहा है। शांत रहें।';
      if (isTamil) fb = '🚨 அவசர SOS! மருத்துவ குழு எச்சரிக்கப்படுகிறது. அமைதியாக இருங்கள்.';
      if (isKannada) fb = '🚨 ತುರ್ತು SOS! ವೈದ್ಯಕೀಯ ತಂಡಕ್ಕೆ ಎಚ್ಚರಿಕೆ ನೀಡಲಾಗುತ್ತಿದೆ. ಶಾಂತವಾಗಿರಿ.';
      speakResponse(fb, '🚨 EMERGENCY');
      onCommand({ type: 'QUERY_AI', query: `EMERGENCY: ${text}` });
      return;
    }

    // ── Intent: Prasadam info ────────────────────────────────────────────────
    const isPrasadam = /prasad|prasadam|laddu|anna prasadam|food|bhog|నైవేద్యం|ప్రసాదం|பிரசாதம்|ಪ್ರಸಾದ|prasad kahan|ladoo/i.test(t);
    if (isPrasadam) {
      let fb = '🙏 Prasadam queue status and distribution points are active on the map. I am locating the nearest counter.';
      if (isTelugu) fb = '🙏 ప్రసాదం పంపిణీ పాయింట్లు మ్యాప్‌లో ఉన్నాయి. సమీపంలోని కౌంటర్ వెతుకుతున్నాను.';
      if (isHindi) fb = '🙏 प्रसाद वितरण केंद्र मानचित्र पर हैं। निकटतम काउंटर खोज रहा हूं।';
      if (isTamil) fb = '🙏 பிரசாதம் விநியோக புள்ளிகள் வரைபடத்தில் உள்ளன. அருகிலுள்ள இடம் கண்டுபிடிக்கிறேன்.';
      if (isKannada) fb = '🙏 ಪ್ರಸಾದ ವಿತರಣಾ ಕೇಂದ್ರಗಳು ನಕ್ಷೆಯಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ. ಹತ್ತಿರದ ಕೌಂಟರ್ ಹುಡುಕುತ್ತಿದ್ದೇನೆ.';
      speakResponse(fb, '🙏 PRASADAM');
      onCommand({ type: 'QUERY_AI', query: text });
      return;
    }

    // Default: Just pass to AI with feedback
    speakResponse(speechFeedback, '🤖 CHAT ASSISTANT');
    onCommand({ type: 'QUERY_AI', query: text });
  }, [onCommand, config, liveData, onOpenPassport, speakResponse]);

  // quick regexes for urgent local control
  const stopRE = /\b(stop|pause|halt|stop playing|pause playing|ఆపు|స్టాప్|நிறுத்து|ನಿಲ್ಲಿಸು)\b/i;

  const toggleListening = async () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

   // Premium Siri Chime
  const playStartupChime = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      
      // Dual tone for premium feel
      osc1.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
      osc2.frequency.setValueAtTime(554.37, audioCtx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1108.73, audioCtx.currentTime + 0.1);

      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.3);
      osc2.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.warn('Audio chime failed:', e);
    }
  };

  const startListening = async () => {
    playStartupChime();
    let autoStopTimer = null;
    try {
      if (debugMode) console.debug('[VOICE] startListening invoked');
      const constraints = { audio: { 
        noiseSuppression: !!audioSettings.noiseSuppression, 
        echoCancellation: !!audioSettings.echoCancellation, 
        autoGainControl: !!audioSettings.autoGainControl } };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      // Real-time Visual Transcription (Siri Style)
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const Recognition = window.webkitSpeechRecognition || window.SpeechRecognition;
        const recognition = new Recognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        // Prefer regional languages if available; fall back to broad English if not
        recognition.lang = (navigator.language && navigator.language.startsWith('te')) ? 'te-IN' : (navigator.language || 'en-US');

        recognition.onstart = () => {
          recognitionStartingRef.current = false;
          recognitionStartedRef.current = true;
          console.debug('[VOICE] recognition started');
          if (debugMode) console.debug('[VOICE][DEBUG] recognition.onstart fired');
        };

        recognition.onresult = (event) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const t = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              setTranscript(t);
              // urgent stop command: dispatch global stop-audio immediately
              try {
                if (stopRE.test(t)) {
                  window.dispatchEvent(new Event('darshan:stop-audio'));
                  clearTimeout(autoStopTimer);
                  try { recognition.stop(); } catch (e) {}
                  return;
                }
              } catch (e) {}
              // Auto-submit: debounced stop so the command fires after the user finishes speaking.
              // Uses a 1.2 s window so multi-sentence phrases still combine into one command.
              clearTimeout(autoStopTimer);
              autoStopTimer = setTimeout(() => {
                if (isListeningRef.current) stopListening();
              }, 1200);
            } else {
              interimTranscript += t;
            }
          }
          if (interimTranscript) setTranscript(interimTranscript);
        };

        // Keep recognition alive: when it ends (common in browsers), restart if we still intend to listen
        recognition.onend = () => {
          recognitionStartedRef.current = false;
          recognitionStartingRef.current = false;
          if (isListeningRef.current) {
            // Restart only if not already attempting to start
            if (!recognitionStartingRef.current && !recognitionStartedRef.current) {
              recognitionStartingRef.current = true;
              // Delay slightly and guard against duplicate starts
              setTimeout(() => {
                if (recognitionStartedRef.current || !isListeningRef.current) { recognitionStartingRef.current = false; return; }
                try {
                  recognition.start();
                } catch (e) {
                  console.warn('Recognition restart failed', e);
                  recognitionStartingRef.current = false;
                }
              }, 250);
            }
          }
        };

        // On error, attempt a gentle restart; handle no-speech and abort specially
        recognition.onerror = (err) => {
          const errName = err && (err.error || err.name || err.type) ? (err.error || err.name || err.type) : '';
          if (errName === 'aborted' || errName === 'AbortError') {
            if (debugMode) console.debug('[VOICE][DEBUG] recognition aborted (expected)', err);
            return;
          }
          if (errName === 'no-speech') {
            // ignore momentary no-speech and keep listening
            if (debugMode) console.debug('[VOICE] no-speech detected; continuing');
            return;
          }
          console.warn('[VOICE] Speech recognition error', err);
          // For other errors, surface a Siri-style message and avoid tight restart loops
          try {
            const userMsg = 'Speech recognition failed. Falling back to recorded audio or try again.';
            setError(userMsg);
            speakResponse(userMsg, '⚠️ SPEECH');
          } catch (e) { /* ignore speak failures */ }

          // Stop recognition to reset state; do not auto-restart immediately to avoid InvalidStateError
          try { recognition.stop(); } catch (e) { /* ignore */ }
          recognitionStartedRef.current = false;
          recognitionStartingRef.current = false;
          // If still listening, we will keep recording audio and attempt remote transcription on stop
          return;
        };

        recognitionRef.current = recognition;
        // Start recognition if not already starting/started
        if (!recognitionStartedRef.current && !recognitionStartingRef.current) {
          recognitionStartingRef.current = true;
          try {
            recognition.start();
          } catch (e) {
            console.warn('Recognition.start() threw', e);
            recognitionStartingRef.current = false;
          }
        }
        mediaRecorderRef.current.onstop_recognition = () => { try { recognitionRef.current?.stop(); } catch (e) { } };
      }

      // If SpeechRecognition isn't available or repeatedly failing, we still keep recording and will transcribe on stop

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        if (mediaRecorderRef.current.onstop_recognition) mediaRecorderRef.current.onstop_recognition();
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        
        setIsProcessing(true);
        // Decide whether to use remote transcription or force local-only flow
        let finalNeural = { text: null, error: null };
        if (!forceLocal) {
          // We still call the neural transcriber for better final accuracy
          finalNeural = await transcribeAudio(audioBlob);
        } else {
          console.debug('[VOICE] Force-local enabled: skipping remote transcription');
        }
        setIsProcessing(false);

        // If the neural transcriber returned an error, surface it as a Siri-style error
        if (finalNeural && finalNeural.error) {
          const errMsg = finalNeural.error;
          console.warn('[VOICE] Neural transcription error:', errMsg);
          // Display visual error and speak it in a friendly Siri voice
          const speakMsg = (errMsg && errMsg.startsWith('HTTP_401'))
            ? 'Transcription service unauthorized. Please check your API key and permissions.'
            : (errMsg === 'GROQ_API_KEY_MISSING')
              ? 'Transcription service is not configured. Please set VITE_GROQ_API_KEY.'
              : 'Transcription service failed. Please check your network or try again later.';
          setError(speakMsg);
          speakResponse(speakMsg, '⚠️ TRANSCRIPTION');
          // still allow fallback to any interim transcript available
        }

        // Use neural text if available, otherwise fallback to the real-time transcript we captured
        const textToProcess = (finalNeural && finalNeural.text) || transcript;
        if (textToProcess) {
          handleVoiceCommand(textToProcess);
        } else {
          // No transcript captured locally; inform user and fallback to TTS guidance
          console.warn('[VOICE] No local transcript available');
          const userMsg = 'I could not capture your voice clearly. Please try again or tap the microphone.';
          setError(userMsg);
          speakResponse(userMsg, '⚠️ VOICE');
        }
        
        // Cleanup stream
        if (debugMode) console.debug('[VOICE] mediaRecorder onstop — cleaning stream');
        try { stream.getTracks().forEach(track => track.stop()); } catch (e) {}
        try { streamRef.current = null; } catch (e) {}
      };

      mediaRecorderRef.current.start();
      setIsListening(true);
      isListeningRef.current = true;
      startWaveform(stream);
      setError(null);
    } catch (err) {
      console.error('[VOICE] Microphone Access Denied:', err);
      setError("Microphone access denied. Please enable it in settings.");
    }
  };

  const stopListening = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      // If stream still exists and recorder isn't active, stop tracks to force mic release
      if (streamRef.current) {
        if (debugMode) console.debug('[VOICE] stopListening stopping tracks');
        try { streamRef.current.getTracks().forEach(t => t.stop()); } catch (e) {}
        streamRef.current = null;
      }
      mediaRecorderRef.current = null;
    } catch (e) { /* ignore */ }
    setIsListening(false);
    isListeningRef.current = false;
    stopWaveform();
  };

  return (
    <AnimatePresence>
      {(isListening || isProcessing) && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[30000] flex flex-col items-center justify-end pb-32 pointer-events-auto bg-slate-950/60 backdrop-blur-2xl"
        >
          {/* SIRI NEBULA BACKGROUND — shifts to emerald when speaking */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              animate={{ 
                scale: isSpeaking ? [1.1, 1.3, 1.1] : [1, 1.2, 1],
                rotate: [0, 90, 0],
                opacity: isSpeaking ? [0.4, 0.65, 0.4] : [0.3, 0.5, 0.3]
              }}
              transition={{ duration: isSpeaking ? 4 : 10, repeat: Infinity }}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] blur-[120px] rounded-full transition-all duration-1000 ${
                isSpeaking
                  ? 'bg-gradient-to-tr from-emerald-600/40 via-teal-500/30 to-cyan-400/30'
                  : 'bg-gradient-to-tr from-blue-600/30 via-purple-600/30 to-pink-600/30'
              }`} 
            />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-12 w-full max-w-2xl px-8">
            {/* Transcript Display */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center"
            >
              <h2 className={`text-4xl font-black uppercase tracking-tighter mb-4 font-outfit transition-colors duration-700 ${
                isSpeaking ? 'text-emerald-400/80' : 'text-white/40'
              }`}>
                {isProcessing ? 'Processing...' : isSpeaking ? 'Speaking...' : 'Darshnam Voice Assistant'}
              </h2>

              {/* Intent Detection Chip */}
              <AnimatePresence>
                {detectedIntent && (
                  <motion.div
                    key={detectedIntent}
                    initial={{ opacity: 0, y: -10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 mb-3 rounded-full bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-md"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-[0.3em]">{detectedIntent}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-2xl font-bold text-white leading-tight min-h-[60px] max-w-lg mx-auto">
                {transcript ? (
                  <span>
                    {transcript}
                    {!isProcessing && isListening && !isSpeaking && <span className="opacity-30 animate-pulse">...</span>}
                  </span>
                ) : (
                  <span className="opacity-50 italic">How can I assist your pilgrimage?</span>
                )}
              </p>
            </motion.div>

            {/* Siri Waveform — glow changes with speaking state */}
            <div className="relative w-64 h-64 flex items-center justify-center">
              <canvas 
                ref={canvasRef} 
                width={256} 
                height={256} 
                className="relative z-20"
              />
              <motion.div 
                animate={{ scale: isSpeaking ? [1, 1.15, 1] : [1, 1.05, 1], opacity: isSpeaking ? [0.15, 0.35, 0.15] : [0.05, 0.1, 0.05] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className={`absolute inset-0 rounded-full blur-3xl transition-colors duration-700 ${
                  isSpeaking ? 'bg-emerald-500/30' : 'bg-white/5'
                }`}
              />
              <div className={`absolute inset-4 border rounded-full animate-spin-slow transition-colors duration-700 ${
                isSpeaking ? 'border-emerald-400/30' : 'border-white/10'
              }`} />
              {/* Center pulse ring */}
              {isSpeaking && (
                <motion.div
                  animate={{ scale: [0.6, 1.4, 0.6], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  className="absolute w-8 h-8 rounded-full border-2 border-emerald-400/60 z-30"
                />
              )}
            </div>

            {/* Error Message */}
            {error && (
               <div className="bg-rose-500/20 border border-rose-500/40 px-6 py-2 rounded-full text-rose-200 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                  {error}
               </div>
            )}

            {/* Control Button */}
            <button 
              onClick={stopListening}
              className="w-20 h-20 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 transition-all active:scale-95 group"
            >
              <MicOff size={32} className="text-white group-hover:scale-110 transition-transform" />
            </button>
            {/* Play Prompt (tap-to-play) */}
            {playPrompt && (
              <div className="fixed bottom-48 left-1/2 -translate-x-1/2 z-[31000] bg-white/95 border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-xl">
                <div className="flex-1">
                  <div className="text-sm font-black">Audio ready</div>
                  <div className="text-xs text-slate-600">Tap Play to enable sacred audio playback</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={async () => {
                    // Try candidates sequentially
                    const { candidates, title } = playPrompt;
                    for (const src of candidates) {
                      try {
                        const a = audioRef.current || new Audio();
                        a.pause();
                        a.src = src;
                        audioRef.current = a;
                        await a.play();
                        setPlayPrompt(null);
                        return;
                      } catch (err) {
                        console.warn('[VoiceController] Play candidate failed', src, err);
                        continue;
                      }
                    }
                    // If none worked, fallback to speech
                    synthesizeSpeech(title || 'Playing audio');
                    setPlayPrompt(null);
                  }} className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold">Play</button>
                  <button onClick={() => setPlayPrompt(null)} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">Dismiss</button>
                </div>
              </div>
            )}
            {/* Debug Panel when enabled via localStorage.darshan_siri_debug = '1' */}
            {debugMode && (
              <div className="fixed top-20 right-6 z-[32000] w-96 p-3 bg-white/90 border border-slate-200 rounded-md text-xs text-slate-800 selectable">
                <div className="font-black mb-2">Siri Debug</div>
                <div><strong>isListening:</strong> {String(isListening)}</div>
                <div><strong>isProcessing:</strong> {String(isProcessing)}</div>
                <div><strong>transcript:</strong> {transcript || '-'}</div>
                <div><strong>playPrompt:</strong> {playPrompt ? JSON.stringify(playPrompt) : '-'}</div>
                <div><strong>audio.src:</strong> {audioRef.current ? (audioRef.current.src || '-') : '-'}</div>
                <div><strong>audio.paused:</strong> {audioRef.current ? String(audioRef.current.paused) : '-'}</div>
                <div><strong>lastAudioError:</strong> {lastAudioError || '-'}</div>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => { if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; } }} className="px-2 py-1 bg-slate-100 border rounded">Stop</button>
                  <button onClick={() => { if (audioRef.current) { audioRef.current.play().catch(e => setLastAudioError(String(e))); } }} className="px-2 py-1 bg-slate-100 border rounded">Try Play</button>
                </div>
                <div className="mt-3">
                  <div className="font-semibold">Audio Settings</div>
                  <div className="mt-2 flex flex-col gap-2 text-[12px]">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={audioSettings.noiseSuppression} onChange={(e) => setAudioSettings(s => ({ ...s, noiseSuppression: e.target.checked }))} />
                      <span>Noise Suppression</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={audioSettings.echoCancellation} onChange={(e) => setAudioSettings(s => ({ ...s, echoCancellation: e.target.checked }))} />
                      <span>Echo Cancellation</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={audioSettings.autoGainControl} onChange={(e) => setAudioSettings(s => ({ ...s, autoGainControl: e.target.checked }))} />
                      <span>Auto Gain Control</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <span className="text-[11px]">High-pass (Hz)</span>
                      <input type="number" value={audioSettings.highPassFreq} onChange={(e) => setAudioSettings(s => ({ ...s, highPassFreq: Number(e.target.value) || 0 }))} className="ml-2 w-20 px-1 py-0.5 border rounded" />
                    </label>
                    <div className="flex gap-2">
                      <button onClick={() => { localStorage.setItem('darshan_audio_settings', JSON.stringify(audioSettings)); window.dispatchEvent(new Event('storage')); }} className="px-2 py-1 bg-slate-100 border rounded">Save</button>
                      <button onClick={() => { localStorage.removeItem('darshan_audio_settings'); setAudioSettings({ noiseSuppression: true, echoCancellation: true, autoGainControl: true, highPassFreq: 80 }); window.dispatchEvent(new Event('storage')); }} className="px-2 py-1 bg-red-100 border rounded">Reset</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Status Bar */}
          <div className={`absolute bottom-8 flex items-center gap-3 px-6 py-2 rounded-full border backdrop-blur-md transition-all duration-700 ${
            isSpeaking ? 'bg-emerald-900/30 border-emerald-400/20' : 'bg-white/5 border-white/10'
          }`}>
            <Zap size={14} className={isProcessing ? 'text-yellow-400 animate-pulse' : isSpeaking ? 'text-emerald-400 animate-pulse' : 'text-blue-400'} />
            <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.4em]">
              {isProcessing ? 'Processing voice...' : isSpeaking ? 'Speaking...' : 'Listening...'}
            </span>
          </div>
        </motion.div>
      )}

      {/* FLOATING TRIGGER (When not active) */}
      {!isListening && !isProcessing && (
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[20000] pointer-events-auto"
        >
          <button 
            onClick={toggleListening}
            className="w-16 h-16 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Mic size={24} className="text-slate-900 relative z-10" />
            <div className="absolute -inset-1 bg-yellow-500/5 blur opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VoiceController;
