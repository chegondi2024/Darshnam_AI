import { callGroqAi, isGroqEnabled } from "./aiProvider";
import { getOptimalVisitWindow } from "./predictionService";
import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
  { id: 'temple', name: 'Varaha Lakshmi Narasimha Temple (Hilltop)', coords: [17.7665, 83.2505], type: 'core' },
  { id: 'bus_stand', name: 'Simhachalam Downhill Bus Stand', coords: [17.7600, 83.2450], type: 'waypoint' },
  { id: 'cloak_room_hilltop', name: 'Hilltop Cloak Room (Locker)', coords: [17.7662, 83.2502], type: 'locker' },
  { id: 'toilet_downhill', name: 'Downhill Public Toilet Complex', coords: [17.7598, 83.2448], type: 'toilet' },
  { id: 'medical_sos', name: 'Devasthanam First Aid Center', coords: [17.7668, 83.2508], type: 'health' },
  { id: 'madhavadhara', name: 'Madhavadhara (Trekking Path)', coords: [17.7500, 83.2700], type: 'waypoint' }
];

const SACRED_KNOWLEDGE = {
  darshan: {
    free: 'Dharma Darshanam. Hilltop entry. [Wait: Synchronized via Live Telemetry].',
    special: 'Rs. 100 / Rs. 300 tickets available for faster access. [Wait: Synchronized via Live Telemetry].',
    chandanotsavam: 'CRITICAL: Annual Nijaroopa Darshanam occurs on Akshaya Tritiya. The ONLY day to see the deity without the sandalwood cover.',
    senior_priority: 'Separate entry for seniors (65+) and differently-abled near the main mandapam. Use official Devasthanam shuttles for hilltop access.',
    infant_priority: 'Parents with infants (under 1 year) are given priority in the special darshan queue.'
  },
  accommodation: {
    'HILLTOP_COTTAGES': 'Limited luxury suites at the hilltop. Rs. 1500 to Rs. 3000. Online booking mandatory.',
    'SIMHAGIRI_DOWNHILL': 'Devasthanam guesthouse near the downhill bus stand. Rs. 500 (Non-AC), Rs. 800 (AC).',
    'PRIVATE_LODGES': 'Available near Simhachalam railway station and base of the hill. Rs. 800 to Rs. 2000.',
    'LOCKERS': 'Primary Cloak Room for valuables is located at the hilltop near temple entrance. [Node: cloak_room_hilltop]'
  },
  transport_intelligence: {
    'FREE_BUS': 'Simhadri Free Bus operates from Downhill to Hilltop every 10 mins. HIGHLY RECOMMENDED.',
    'GHAT_ROAD': 'Vehicle Toll: Rs. 100 per car. Open 5 AM to 9 PM.'
  },
  chandanotsavam_intel: {
    'NIJAROOPA': 'Lord Varaha Lakshmi Narasimha Swamy is seen in his original form. For the rest of the year, he is covered in 4 layers of sandalwood paste.',
    'PROCESS': 'Lakhs of devotees attempt the climb. Direct vehicles to hilltop are BANNED on this day. Use official Devasthanam shuttles only.'
  },
  prasadam_intelligence: {
    'FLAGSHIP': 'Simhagiri Laddu (Big/Small). Known for the unique aroma of camphor.',
    'PAID': 'Small Laddu: Rs. 20. Big Laddu: Rs. 100.',
    'LOCATION': 'Prasadam counters are near the main kalyana mandapam exit. [Wait: Synchronized via Live Telemetry].',
    'FREE': 'Anna Prasadam served daily at the downhill complex.'
  },
  logistics: {
    ghat_road: 'Simhagiri Ghat Road is steep. Open 5 AM to 9 PM. Private vehicles require prior permission on Chandanotsavam day.',
    free_bus: 'Simhadri Free Bus operates from Downhill to Hilltop every 10 mins. Highly recommended over personal vehicles.',
    trekking: 'Madhavadhara steps route (approx 1000 steps). Scenic but demands good cardiac health. Carry water.',
    sevas: 'Nitya Kalyanam (Daily divine wedding of Lord and Goddess — deeply auspicious for families), Ashtottaram (108 divine names recitation), Sahasra Namarchana (1000 names offering with flowers). Special Nijaroopa Darshan (Sandalwood removal) during Chandanotsavam — the ONLY day to see the Lord\u2019s original form.',
    festivals: 'Chandanotsavam (Apr/May) is the supreme festival — Direct personal vehicles BANNED, use official shuttles. Giripradakshina (Ashadha Pournami): 32km foot circumambulation of the hill. Brahmotsavam (Oct/Nov): 7-day grand festival.'
  },
  facilities: {
    toilets: 'Toilets are available both downhill (bus stand) and hilltop (near exit). [Node: toilet_downhill]',
    lockers: 'Primary Cloak Room for valuables is located at the hilltop near temple entrance. [Node: cloak_room_hilltop]',
    medical: 'First Aid Center and Emergency Oxygen are available at the hilltop mission hub. [Node: medical_sos]',
    lost_found: 'Report to the Devasthanam counter near the main hilltop entrance.'
  },
  timings: {
    overview: 'Temple Darshan starts at 6:00 AM and closes at 9:00 PM. Ghat road closes at 9:00 PM.',
    special: 'Afternoon break: 1:00 PM – 4:00 PM. VVIP slots usually early morning.',
    best_time: 'Shortest wait: Tuesday and Wednesday before 10 AM.'
  },
  festival_hub: {
    chandanotsavam: {
      name: 'Chandanotsavam (Nijaroopa Darshanam)',
      date: 'Akshaya Tritiya (Apr/May)',
      booking_site: 'https://chandanotsavam.ap.gov.in',
      mandate: 'Direct hill climbing BANNED. Use ONLY official Devasthanam shuttle buses from Simhachalam downhill. Traffic congestion begins 3 days before.',
      tickets: 'Rs. 1000 (VIP), Rs. 1500 (VVIP), Rs. 500 (Standard) available online. Book weeks in advance.',
      ritual: 'The sandalwood covering (applied daily for 364 days) is removed in a grand public ceremony. The original Ugra Narasimha form is visible for exactly 24 hours.'
    },
    nitya_kalyanam: {
      name: 'Nitya Kalyanam (Daily Divine Wedding)',
      time: 'Performed daily (Afternoon)',
      significance: 'The sacred union of Lord Varaha Lakshmi Narasimha Swamy and Goddess Lakshmi is re-enacted daily. Families seeking blessings for marriage, childbirth, and domestic harmony attend.',
      dress_code: 'Traditional attire recommended for the ceremony.'
    },
    giripradakshina: {
      name: 'Giripradakshina',
      date: 'Ashadha Pournami (Full Moon — Jun/Jul)',
      desc: '32 KM hill circumambulation by foot. Lakhs of devotees participate year after year. The walk begins at midnight and pilgrims complete it by morning. Special water and medical stations are set up along the route.',
      preparation: 'Wear comfortable footwear. Carry water, light snacks. Medical teams deployed along the route.'
    }
  }
};

/**
 * SIMHACHALAM SECTOR AI (v3.0 - SOVEREIGN GUIDE)
 * Synchronized with the Universal Mission Knowledge Base (Project DNA).
 * Handles Varaha Lakshmi Narasimha hilltop logistics and Chandanotsavam intelligence.
 */
export const chatWithSimhachalamAi = async (prompt, status) => {
  const text = prompt.toLowerCase();
  const targetLang = prompt.includes('[LANGUAGE:TE]') ? 'te' : prompt.includes('[LANGUAGE:HI]') ? 'hi' : 'en';
  
  try {
    const projectBriefing = getProjectBriefing();

    const systemPrompt = `You are the SIMHACHALAM VARAHA LAKSHMI NARASIMHA MISSION AI. You are an expert on Simhachalam pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

    GOLDEN RULES:
    1. Every "explanation" MUST start with "Om Namo Narasimhaya".
    2. NEVER ask for clarification. ALWAYS give a final direct answer.
    3. If the user says "prasadam", "laddu", "prasad location" → show Prasadam counter on map near mandapam exit.
    4. If the user says "show in map [place]" or "location of [place]" → respond with map_commands.
    5. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
    6. ALWAYS include map_commands for any location or navigation question.
    7. CHANDANOTSAVAM ALERT: On Akshaya Tritiya, direct vehicles to hilltop are BANNED — use official shuttles only.

    SIMHACHALAM COORDINATES (use for map_commands):
    - Varaha Narasimha Temple (Hilltop): [17.7665, 83.2505]
    - Prasadam Counter (Mandapam Exit): [17.7660, 83.2500]
    - Prasadam Route: [[17.7665, 83.2505], [17.7662, 83.2502], [17.7660, 83.2500]]
    - Downhill Bus Stand: [17.7600, 83.2450]
    - Hilltop Locker/Cloak Room: [17.7662, 83.2502]
    - Medical Center: [17.7668, 83.2508]

    FORMAT (JSON):
    {
      "explanation": "Om Namo Narasimhaya. [your clear direct answer]",
      "map_commands": [{"action": "draw_route", "points": [[lat,lng],...], "zoom": 17} OR {"action": "set_view", "center": [lat,lng], "zoom": 17, "label": "Place Name"}],
      "visual_data": { "type": "NAVIGATOR_HUB | INFO | PRIME", "decision": "GO|CAUTION|AVOID" }
    }`;

    const context = `
      PROJECT DNA: ${projectBriefing}
      TACTICAL KNOWLEDGE: ${JSON.stringify(SACRED_KNOWLEDGE)}
      METEO_DATA: ${JSON.stringify(status.weather)}
      LIVE HUB TELEMETRY: ${JSON.stringify(status)}
    `;

    const response = await callGroqAi({
      systemPrompt,
      userContext: context,
      userPrompt: prompt
    });

    if (text.includes('hill') || text.includes('climb') || text.includes('bus') || text.includes('shuttle') || text.includes('transit')) {
      if (response.map_commands && response.map_commands.length === 0) {
        response.map_commands.push({ action: 'set_view', center: [17.7665, 83.2505], zoom: 17 });
      }
    }
    
    if (text.includes('darshan') || text.includes('nijaroopa') || text.includes('akshaya tritiya') || text.includes('infant')) {
       for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan)) {
          const searchKey = key.split('_').join(' ').toLowerCase();
          if (text.includes(searchKey) || (key === 'infant_priority' && text.includes('infant'))) {
             return { ...response, explanation: `Om Namo Narasimhaya. Sacred Briefing: ${val}` };
          }
       }
    }

    if (text.includes('laddu') || text.includes('prasadam') || text.includes('sweet') || text.includes('prasad')) {
       const pi = SACRED_KNOWLEDGE.prasadam_intelligence;
       return { 
          ...response,
          explanation: `Om Namo Narasimhaya. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID} | Live Wait: ${status.prasadam_metrics?.wait_time || '--'}. Projecting route on map!`,
          map_commands: [{ action: 'set_view', center: [17.7660, 83.2500], zoom: 18, label: 'Prasadam Counters' }],
          visual_data: { type: 'PRIME', decision: 'GO' }
       };
    }

    return response;
  } catch (e) {
    console.error("Simhachalam Sector Disrupted:", e);
    return generateFallback(text, status, targetLang);
  }
};

const generateFallback = (query, status, selectedLang) => {
  const sk = SACRED_KNOWLEDGE;

  // Extract coordinates from either [ASK_MAP: lat=X, lng=Y] or [user_coords: X, Y]
  let userCoords = null;
  const askMapMatch = query.match(/\[ASK_MAP:\s*lat=([\d.]+),\s*lng=([\d.]+)\]/);
  const coordsMatch = query.match(/\[user_coords:\s*([\d.]+),\s*([\d.]+)\]/);
  if (askMapMatch) userCoords = [parseFloat(askMapMatch[1]), parseFloat(askMapMatch[2])];
  else if (coordsMatch) userCoords = [parseFloat(coordsMatch[1]), parseFloat(coordsMatch[2])];

  const text = query.toLowerCase().replace(/\[ASK_MAP:[^\]]+\]/, '').replace(/\[user_coords:[^\]]+\]/, '').replace(/\[language:[^\]]+\]/i, '').replace(/[^\w\s]/g, ' ').replace(/-/g, ' ');

  const lang = selectedLang || 'en';
  const mantra = lang === 'te' ? 'ఓం నమో నరసింహాయ' : lang === 'hi' ? 'ॐ नमो नरसिंहाय' : 'Om Namo Narasimhaya';

  // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
  if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
      return {
          explanation: `${mantra}. Sacred Dining Intel: In Simhachalam, visit the Devasthanam Annadana Hall (downhill/uphill) or restaurants near the downhill bus stand. Variety is higher at the base.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }
  
  if (text.includes('weather') || text.includes('rain') || text.includes('hot') || text.includes('temperature')) {
      const w = status.weather || {};
      return {
          explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Clear'}. Temp: ${w.temp || '31'}°C. The hill-top view is clear. Higher humidity expected due to coastal proximity.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('traffic') || text.includes('road') || text.includes('ghat')) {
      const t = status.traffic_intelligence || {};
      return {
          explanation: `${mantra}. Transit Synchronicity: Ghat Road: ${t.up_ghat?.status || 'Active'}. Downhill Bus Stand: Clear. Check the Devasthanam bus frequency in the live hub.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('community') || text.includes('group') || text.includes('experience') || text.includes('share') || text.includes('other user') || text.includes('what people say')) {
      return { explanation: `${mantra}. Our Devotee Community (Retention Engine) is active! Share your mission experience and connect with others in the "Connect" module.`, visual_data: { type: 'INFO', decision: 'GO' } };
  }
  if (text.includes('tracker') || text.includes('habit') || text.includes('progress') || text.includes('my visit') || text.includes('sadhana') || text.includes('ritual suggestion')) {
      return { explanation: `${mantra}. Your Spiritual Progress Tracker (Personalization Engine) is ready. Access the "Sadhana" module to see your progress!`, visual_data: { type: 'INFO', decision: 'GO' } };
  }
  if (text.includes('discover') || text.includes('nearby temple') || text.includes('local shrine') || text.includes('near me') || text.includes('other temple')) {
      return { explanation: `${mantra}. Initiating Local Power Engine. Open the "Explore" module to see local shrines based on your location.`, visual_data: { type: 'INFO', decision: 'GO' } };
  }
  if (text.includes('emergency') || text.includes('medical help') || text.includes('lost child') || text.includes('missing') || text.includes('lost item')) {
      return { explanation: `${mantra}. 🚨 EMERGENCY PROTOCOL: Use the SOS button on your sidebar. I will guide you to nearest help desk or medical clinic.`, visual_data: { type: 'INFO', decision: 'CAUTION' } };
  }

  const LOCALIZED = {
    te: {
      briefing: `ఓం నమో నరసింహాయ. పవిత్ర బ్రీఫింగ్: సింహాద్రి అప్పన్న లడ్డు అందుబాటులో ఉంది. [లైవ్ స్థితి: ${status.prasadam_metrics?.stock_status || 'సింక్ అవుతోంది'}]`,
      recovery: "ఓం నమో నరసింహాయ. సింహాచలం సెక్కర్ 04 మిషన్ లింక్ ప్రస్తుతం అస్థిరంగా ఉంది. నేను మీ నరసింహ మిషన్ కమాండర్."
    },
    hi: {
      briefing: `ॐ नमो नरसिंहाय। पवित्र ब्रीफिंग: सिंहाद्रि अप्पन्ना लड्डू उपलब्ध है। [लाइव स्थिति: ${status.prasadam_metrics?.stock_status || 'सिंक हो रहा है'}]`,
      recovery: "ॐ नमो नरसिंहाय। सिम्हाचलम सेक्टर 04 मिशन लिंक वर्तमान में अस्थिर है। मैं आपका नरसिंह मिशन कमांडर हूं।"
    },
    en: {
      briefing: `Om Namo Narasimhaya. Sacred Briefing: Simhadri Appanna Laddu is available. [Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}]`,
      recovery: "Om Namo Narasimhaya. Simhachalam Sector 04 Mission Link is currently unstable due to a sacred grid disruption. I am your Narasimha Mission Commander."
    }
  };

  const activeLang = LOCALIZED[lang] ? lang : 'en';

  if (text.includes('laddu') || text.includes('prasadam') || text.includes('prasad')) {
     const pi = sk.prasadam_intelligence;
     return { 
        explanation: `${mantra}. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID}. Projecting route on map!`,
        map_commands: [{ action: 'set_view', center: [17.7660, 83.2500], zoom: 18, label: 'Prasadam Counters' }],
        visual_data: { type: 'PRIME', decision: 'GO' }
     };
  }

  return {
    explanation: LOCALIZED[activeLang].recovery,
    map_commands: [{ 
      action: 'set_view', 
      center: [17.7665, 83.2505], 
      zoom: 17,
      label: 'Sector 04 Hill Transit Status',
      id: 'temple'
    }],
    visual_data: { type: 'RECOVERY_MODE', decision: 'CAUTION' }
  };
};
