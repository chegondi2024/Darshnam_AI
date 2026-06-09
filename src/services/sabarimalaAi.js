import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";
import { panchangamService } from "./panchangamService";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
  { id: 'pamba', name: 'Pamba Base Camp', coords: [9.3804, 77.0022], type: 'core' },
  { id: 'sanctum', name: 'Sannidhanam Main Shrine', coords: [9.4346, 77.0814], type: 'core' },
  { id: 'steps', name: 'Pathinettampadi (18 Holy Steps)', coords: [9.4330, 77.0830], type: 'waypoint' },
  { id: 'cloak_room_pamba', name: 'Pamba Cloak Room (Locker)', coords: [9.3800, 77.0025], type: 'locker' },
  { id: 'toilet_sannidhanam', name: 'Sannidhanam Public Toilet', coords: [9.4340, 77.0810], type: 'toilet' },
  { id: 'medical_pamba', name: 'Pamba Medical Center', coords: [9.3810, 77.0018], type: 'health' },
  { id: 'nilackal', name: 'Nilackal Parking Complex', coords: [9.3550, 77.0240], type: 'transit' }
];

const SACRED_KNOWLEDGE = {
  pilgrimage_rules: {
    vrutham_41_days: 'Mandatory 41-day austerity period. Wearing black/blue/saffron clothing. Walking barefoot.',
    virtual_queue: 'MANDATORY online booking for darshan and trekking via the official Kerala Police portal.',
    irumudikettu: 'Sacred pouch carried on the head. Required for climbing the 18 steps.'
  },
  darshan_types: {
    free_darshan: 'General queue. [Wait: Synchronized via Live Telemetry].',
    virtual_queue: 'Priority slot booking. [Wait: Synchronized via Live Telemetry]. Verification at Pamba.',
    senior_citizen_prioroty: 'Dedicated queue segment for seniors (60+) and differently-abled at Pamba and Sannidhanam. Stretcher/Dolly services available.',
    infant_priority: 'Parents with infants (under 2 years) are given priority in the Sahaya Desk queue at Pamba.'
  },
  accommodation: {
    'PAMPA_BASE_CAMP': 'Temporary pilgrim sheds and dormitories. Free of cost. Managed by Travancore Devaswom Board.',
    'SANNIDHANAM_ROOMS': 'Virtual Queue booked pilgrims can access VQC rooms. Rs. 200 (Non-AC), Rs. 500 (AC). Book well in advance.',
    'SARANAM_GUEST_HOUES': 'Premium rooms at Sannidhanam. Rs. 1000 to Rs. 2000+. Limited availability.',
    'LOCKERS': 'Cloak rooms for luggage are available at Pamba Base Camp. [Node: cloak_room_pamba]'
  },
  transport_intelligence: {
    'PAMPA_BUS_BASE': 'KSRTC Pamba Special service: Runs from Nilackal Parking to Pamba. Rs. 40 one way.',
    'TRACTOR_SERVICE': 'Goods/Emergency transport only. No pilgrim vehicles allowed beyond Pamba.'
  },
  prasadam_intelligence: {
    'FLAGSHIP': 'Aravana Payasam and Appam. The mandatory sacred sweets of the Ayyappa pilgrimage.',
    'PAID': 'Aravana: Rs. 80 per tin. Appam: Rs. 40 per packet.',
    'LOCATION': 'Prasadam counters are at the Sannidhanam, near the main shrine exit. [Wait: Synchronized via Live Telemetry].',
    'FREE': 'Small portion of Appam/Aravana is often distributed as part of Seva activities.'
  },
  trail_info: {
    main_route: 'Pamba → Neelimala → Appachimedu → Saramkuthi → Sannidhanam (5km steep trek). Allow 3–5 hours.',
    forest_route: 'Erumeli → Karimala → Pamba (Traditional 40km forest trek, 2 days). For highly observant pilgrims.',
    sevas: 'Neyyabhishekam (Ghee offering — the primary seva, pilgrims pour ghee from Irumudikettu over the idol), Padi Pooja (worship at the sacred 18 steps), Usha Pooja (pre-dawn worship). Harivarasanam: The closing lullaby sung at 11 PM to ceremonially “put the Lord to sleep”. All pilgrims must exit Sannidhanam after this.',
    trek_prep: 'Carry sufficient water. Wear footwear with good grip for rocky terrain. Emergency cardiac clinics at Appachimedu. Medical camps every 1km on the route.',
    festivals: 'Mandalapooja and Makara Vilakku (Nov 15 - Jan 15) are the peak seasons. Makarajyothi — a divine celestial light — is sighted on Ponnambalamedu hill on Jan 14/15. Said to appear miraculously, sighting it is considered a once-in-a-lifetime blessing.'
  },
  facilities: {
    toilets: 'Sanitized toilets available at Pamba, Neelimala, and Sannidhanam complex. [Node: toilet_sannidhanam]',
    lockers: 'Cloak rooms for luggage are available at Pamba Base Camp before starting the trek. [Node: cloak_room_pamba]',
    medical: 'Emergency cardiac clinics at Appachimedu and Pamba Medical Center (24/7). [Node: medical_pamba]',
    lost_found: 'Report to the Sahaya Desk near the Pamba entry point.'
  },
  festival_hub: {
    mandala_pooja: {
      name: 'Mandala Pooja Season',
      date: 'November 15 – December 26',
      booking_site: 'https://sabarimalaonline.org',
      mandate: 'Virtual Queue booking is MANDATORY. Spot booking at Pamba is very limited. Plan for 10-18 hours trek/wait time during peak days. Pilgrims swelling to 50,000+ per day on key dates.',
      events: 'Mandalapooja day (Dec 26): The grand culmination. Thanganki procession with the deity\u2019s ornaments.'
    },
    makaravilakku: {
      name: 'Makaravilakku Festival',
      date: 'January 14/15',
      booking_site: 'https://sabarimalaonline.org',
      desc: 'Peak of the entire pilgrimage season. Makaradarshanam — a divine light \u2014 is seen from Ponnambalamedu hill. Extreme crowd density. This day, pilgrims witness a new star appearing in the sky (Makarajyothi) while a simultaneous artificial flame is lit at the Sannidhanam.',
      crowd_warning: 'Do NOT attempt without prior Virtual Queue booking. Crowds can reach 1 lakh+ per day.'
    },
    neyyabhishekam_intel: {
      name: 'Neyyabhishekam (Ghee Seva)',
      significance: 'The culminating sacred act of the Sabarimala pilgrimage. The pilgrims pour the pure ghee (coconut ghee) they carried in their Irumudikettu over the idol of Lord Ayyappa. This act symbolizes the ultimate surrender of the ego to the divine.',
      process: 'At Sannidhanam, pilgrims queue for their turn. Priests guide each batch. The ghee is poured while chanting \u201cSwamiye Saranam Ayyappa\u201d.',
      booking: 'Special batches bookable online. General Neyyabhishekam is included in the standard darshan queue.'
    }
  },
  timings: {
    overview: 'Nadayathil (Sanctum) opens for Nirmalaya Darshan at 3:00 AM and closes at 11:00 PM (Harivarasanam).',
    breaks: 'The temple closes between 1:00 PM and 4:00 PM for Ucha Pooja.',
    transit_limit: 'Devotees are not allowed to stay at Sannidhanam after Harivarasanam (11 PM).'
  }
};

/**
 * SABARIMALA SECTOR AI (v3.0 - SOVEREIGN GUIDE)
 * Synchronized with the Universal Mission Knowledge Base (Project DNA).
 * Handles Ayyappa pilgrimage logistics and 18-step sacred protocols.
 */
export const chatWithSabarimalaAi = async (prompt, status) => {
  const text = prompt.toLowerCase();
  const targetLang = prompt.includes('[LANGUAGE:TE]') ? 'te' : prompt.includes('[LANGUAGE:HI]') ? 'hi' : 'en';
  
  try {
    const projectBriefing = getProjectBriefing();

    const systemPrompt = `You are the SABARIMALA AYYAPPA MISSION AI. You are an expert on Sabarimala pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

    GOLDEN RULES:
    1. Every "explanation" MUST start with "Swamiye Saranam Ayyappa".
    2. NEVER ask for clarification. ALWAYS give a final direct answer.
    3. If the user says "prasadam", "aravana", "appam", "prasad location" → show Prasadam counter on map at Sannidhanam exit.
    4. If the user says "show in map [place]" or "location of [place]" → respond with map_commands.
    5. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
    6. ALWAYS include map_commands for any location or navigation question.
    7. VIRTUAL QUEUE IS MANDATORY for darshan. Guide users to sabarimalaonline.org for booking.

    SABARIMALA COORDINATES (use for map_commands):
    - Sannidhanam Main Shrine: [9.4346, 77.0814]
    - Prasadam Counter (Sannidhanam Exit): [9.4340, 77.0810]
    - Prasadam Route: [[9.4346, 77.0814], [9.4343, 77.0812], [9.4340, 77.0810]]
    - 18 Holy Steps (Pathinettampadi): [9.4330, 77.0830]
    - Pamba Base Camp: [9.3804, 77.0022]
    - Pamba Locker/Cloak Room: [9.3800, 77.0025]
    - Medical Center (Pamba): [9.3810, 77.0018]
    - Full Trek Route: [[9.3804, 77.0022], [9.4000, 77.0400], [9.4346, 77.0814]]

    FORMAT (JSON):
    {
      "explanation": "Swamiye Saranam Ayyappa. [your clear direct answer]",
      "map_commands": [{"action": "draw_route", "points": [[lat,lng],...], "zoom": 14} OR {"action": "set_view", "center": [lat,lng], "zoom": 17, "label": "Place Name"}],
      "visual_data": { "type": "NAVIGATOR_HUB | INFO | PRIME", "decision": "GO|CAUTION|AVOID" }
    }`;

      const panchangam = panchangamService.getDailyTimings();
      const context = `
        PROJECT DNA: ${projectBriefing}
        PANCHANGAM: Today is ${panchangam.date}. Rahu Kalam: ${panchangam.rahuKalam}. Yamagandam: ${panchangam.yamagandam}. Ritual Suggestion: ${panchangam.ritualSuggestion}. Auspicious Power: ${panchangam.auspicious}.
        TACTICAL KNOWLEDGE: ${JSON.stringify(SACRED_KNOWLEDGE)}
        METEO_DATA: ${JSON.stringify(status.weather)}
        LIVE HUB TELEMETRY: ${JSON.stringify(status)}
      `;

    const response = await callGroqAi({
      systemPrompt,
      userContext: context,
      userPrompt: prompt
    });

    if (text.includes('trek') || text.includes('path') || text.includes('climb') || text.includes('distance')) {
       if (response.map_commands && response.map_commands.length === 0) {
          response.map_commands.push({ action: 'draw_route', points: [[9.3804, 77.0022], [9.4000, 77.0400], [9.4346, 77.0814]], zoom: 14 });
       }
    }

    if (text.includes('darshan') || text.includes('virtual') || text.includes('irumudi') || text.includes('senior') || text.includes('infant') || text.includes('laddu') || text.includes('prasadam') || text.includes('aravana') || text.includes('appam')) {
       for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan_types)) {
          const searchKey = key.split('_').join(' ').toLowerCase();
          if (text.includes(searchKey) || (key === 'infant_priority' && text.includes('infant'))) {
             return { ...response, explanation: `Swamiye Saranam Ayyappa. Sacred Briefing: ${val}` };
          }
       }
       if (text.includes('irumudi')) {
          return { ...response, explanation: `Swamiye Saranam Ayyappa. Ritual Protocol: ${SACRED_KNOWLEDGE.pilgrimage_rules.irumudikettu}` };
       }
       if (text.includes('laddu') || text.includes('prasadam') || text.includes('aravana') || text.includes('appam') || text.includes('prasad')) {
           const pi = SACRED_KNOWLEDGE.prasadam_intelligence;
           return { 
              ...response,
              explanation: `Swamiye Saranam Ayyappa. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID} | Live Wait: ${status.prasadam_metrics?.wait_time || '--'}. Projecting route on map!`,
              map_commands: [{ action: 'set_view', center: [9.4340, 77.0810], zoom: 18, label: 'Prasadam Counters' }],
              visual_data: { type: 'PRIME', decision: 'GO' }
           };
        }
    }

    return response;
  } catch (e) {
    console.error("Sabarimala Neural Link Failure:", e);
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
  const mantra = lang === 'te' ? 'స్వామియే శరణం అయ్యప్ప' : lang === 'hi' ? 'स्वामीये शरणम अय्यप्पा' : 'Swamiye Saranam Ayyappa';

  // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
  if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
      return {
          explanation: `${mantra}. Sacred Dining Intel: In Sabarimala, visit the Devasthanam Annadana Hall at Sannidhanam or Pamba. For other eateries, limited stalls are available along the trek path.`,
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
      return { explanation: `${mantra}. 🚨 EMERGENCY PROTOCOL: Use the SOS button on your sidebar. I will guide you to nearest help desk or medical clinic.`, visual_data: { type: 'CAUTION', decision: 'CAUTION' } };
  }
  
  if (text.includes('weather') || text.includes('rain') || text.includes('hot') || text.includes('temperature')) {
      const w = status.weather || {};
      return {
          explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Clear'}. Temp: ${w.temp || '26'}°C. High humidity in the forest area. Ensure you are well hydrated for the trek.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('traffic') || text.includes('road') || text.includes('trek')) {
      const t = status.traffic_intelligence || {};
      return {
          explanation: `${mantra}. Transit Synchronicity: Trek Path: ${t.up_ghat?.status || 'Active'}. Nilackal Parking: ${status.nilackal?.status || 'Stable'}. Pamba Bridge: Flowing.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  const LOCALIZED = {
    te: {
      briefing: `స్వామియే శరణం అయ్యప్ప. పవిత్ర బ్రీఫింగ్: అరవణ మరియు అప్పం ప్రసాదం అందుబాటులో ఉంది. [లైవ్ స్థితి: ${status.prasadam_metrics?.stock_status || 'సింక్ అవుతోంది'}]`,
      recovery: "స్వామియే శరణం అయ్యప్ప. శబరిమల సెక్కర్ 06 మిషన్ లింక్ ప్రస్తుతం అస్థిరంగా ఉంది. నేను మీ అయ్యప్ప మిషన్ కమాండర్."
    },
    hi: {
      briefing: `स्वामीये शरणम अय्यप्पा। पवित्र ब्रीफिंग: अरवणा और अप्पम प्रसाद उपलब्ध है। [लाइव स्थिति: ${status.prasadam_metrics?.stock_status || 'सिंक हो रहा है'}]`,
      recovery: "स्वामीये शरणम अय्यप्पा। सबरीमाला सेक्टर 06 मिशन लिंक वर्तमान में अस्थिर है। मैं आपका अयप्पा मिशन कमांडर हूं।"
    },
    en: {
      briefing: `Swamiye Saranam Ayyappa. Sacred Briefing: Aravana and Appam Prasadam are available. [Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}]`,
      recovery: "Swamiye Saranam Ayyappa. Sabarimala Sector 06 Mission Link is currently unstable due to a sacred grid disruption. I am your Ayyappa Mission Commander."
    }
  };

  const activeLang = LOCALIZED[lang] ? lang : 'en';

  if (text.includes('laddu') || text.includes('prasadam') || text.includes('aravana') || text.includes('appam') || text.includes('prasad')) {
     const pi = sk.prasadam_intelligence;
     return { 
        explanation: `${mantra}. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID}. Projecting route on map!`,
        map_commands: [{ action: 'set_view', center: [9.4340, 77.0810], zoom: 18, label: 'Prasadam Counters' }],
        visual_data: { type: 'PRIME', decision: 'GO' }
     };
  }

  return { 
    explanation: LOCALIZED[activeLang].recovery, 
    map_commands: [{ 
      action: 'set_view', 
      center: [9.4346, 77.0814], 
      zoom: 17,
      label: 'Sector 06 Trek-Flow Status',
      id: 'sanctum'
    }],
    visual_data: { type: 'RECOVERY_MODE', decision: 'CAUTION' } 
  };
};
