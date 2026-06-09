import { callGroqAi, isGroqEnabled } from "./aiProvider";
import { getOptimalVisitWindow } from "./predictionService";
import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
  { id: 'temple', name: 'Mallikarjuna Temple (Jyotirlinga)', coords: [16.0740, 78.8680], type: 'core' },
  { id: 'pathala_ganga', name: 'Pathala Ganga (Ropeway)', coords: [16.0820, 78.8750], type: 'waypoint' },
  { id: 'sakshi_ganapathi', name: 'Sakshi Ganapathi', coords: [16.0645, 78.8610], type: 'waypoint' },
  { id: 'cloak_room', name: 'Central Cloak Room (Locker)', coords: [16.0735, 78.8675], type: 'locker' },
  { id: 'toilet_gopuram', name: 'Main Gopuram Toilet Complex', coords: [16.0745, 78.8685], type: 'toilet' },
  { id: 'medical_sos', name: 'Devasthanam Govt Hospital', coords: [16.0750, 78.8690], type: 'health' },
  { id: 'phaladhara', name: 'Phaladhara Panchadhara', coords: [16.0620, 78.8550], type: 'waypoint' }
];

const SACRED_KNOWLEDGE = {
  darshan: {
    free: 'Dharma Darshanam. General queue. [Wait: Synchronized via Live Telemetry].',
    seeghra: 'Rs. 150 ticket. Faster access. [Wait: Synchronized via Live Telemetry].',
    athiseeghra: 'Rs. 300 ticket. Minimal wait. High priority entry.',
    sparsha: 'Rs. 500 ticket. Allows physical contact (Sparsha) with the Jyotirlinga. MANDATORY: Traditional dress code (Dhoti/Saree).',
    senior_citizen: 'Priority entry via a separate queue line. Requires Aadhar/Age proof. Wheelchairs available at primary waypoint.',
    infant_entry: 'Parents with infants (under 1 year) allowed via separate shortcut entry point.'
  },
  accommodation: {
    'GANGA_SADAN': 'Large public guest house. Rs. 500 (Non-AC), Rs. 1200 (AC). Near temple entrance.',
    'GAURI_SADAN': 'Standard rooms for families. Rs. 400 to Rs. 1000. Book online.',
    'SIVA_SADAN': 'Premium Devasthanam suites. Rs. 2000+. Minimal proximity to temple gate.',
    'LOCKERS': 'Central Cloak Room (Locker) is situated within walking distance. [Node: cloak_room]'
  },
  transport_intelligence: {
    'FREE_BUS': 'Devasthanam Free Bus operates between hillbase parking and hilltop temple complex every 15 mins.',
    'ROPEWAY': 'Pathala Ganga Ropeway: Rs. 100 return trip. Avoids the 500+ step descent to the river.'
  },
  dual_significance: {
    'JYOTIRLINGA': 'One of the 12 sacred Jyotirlingas of Lord Shiva (Mallikarjuna Swamy).',
    'SHAKTI_PEETHA': 'One of the 18 Maha Shakti Peethas (Bhramaramba Devi).',
    'PROTOCOL': 'Devotees typically visit Lord Mallikarjuna first, followed by Goddess Bhramaramba.'
  },
  pathala_ganga_intel: {
    'ROPEWAY': 'Starts from Haritha Hotel. Efficient for avoiding the 500+ step descent. 6 AM to 6 PM.',
    'SACRED_DIP': 'Taking a dip in the Krishna River backwaters (Pathala Ganga) is said to wash away all sins.'
  },
  prasadam_intelligence: {
    'FLAGSHIP': 'Srisaila Laddu. Freshly prepared daily.',
    'PAID': 'Laddu: Rs. 20 each. Special packets available at counters.',
    'LOCATION': 'Prasadam counters are near the main entrance (Gopuram) area. [Wait: Synchronized via Live Telemetry].',
    'FREE': 'Anna Prasadam (Annadanam) is served near the temple complex.'
  },
  logistics: {
    forest_gates: 'CRITICAL: Dornala and Mannanur gates CLOSE at 9:00 PM and OPEN at 6:00 AM. Wildlife sanctuary rules apply. Plan to exit the hill before dark.',
    anna_prasadam: 'Free meals provided near the main temple (11 AM to 10 PM).',
    sevas: 'Rudrabhishekam (Daily — the primary Shiva ritual, performed with Milk, Honey, Curd, Ghee, Panchamruta), Chandihomam (powerful protection ritual), Navavarana Pooja (Goddess Bhramaramba), Sahasra Lingarchana (1000-name archana on special days). Sparsha Darshan (Touching the Jyotirlinga, Rs.500 ticket, traditional dress mandatory).',
    festivals: 'Maha Shivaratri (Feb/Mar) is the grandest festival — Lingodbhava Kaala Maharudrabhishekam, Kalyanotsavam. Kartheeka Masam (Nov/Dec): deeply sacred for Shiva pilgrims, daily special abhishekams and massive crowd influx. Ugadi (Mar/Apr) and Bonalu are also major events.'
  },
  facilities: {
    toilets: 'Clean toilet complexes are located near the Main Gopuram and PAC area. [Node: toilet_gopuram]',
    lockers: 'Central Cloak Room is situated within walking distance of the main temple entrance. [Node: cloak_room]',
    medical: 'The Devasthanam Government Hospital is the primary medical SOS point on the hill. [Node: medical_sos]',
    lost_found: 'Report to the Help Desk near the hilltop entry gate.'
  },
  festival_hub: {
    mahashivaratri: {
      name: 'Maha Shivaratri Brahmotsavams',
      date: 'February/March (Magha Masam)',
      booking_site: 'https://srisailadevasthanam.org',
      mandate: 'Extreme rush for Sparsha Darshan. Book your slots 2-3 months in advance. Hill base to Hilltop traffic restricted. Expect 10+ hour queues on the main day.',
      events: 'Lingodbhava Kaala Maharudrabhishekam (midnight ritual of immense power), Kalyanotsavam (divine wedding), Sahasra Kalasha Abhishekam.'
    },
    rudrabhishekam: {
      name: 'Daily Rudrabhishekam',
      time: 'Early morning (5:00 AM – 8:00 AM)',
      significance: 'The sacred abhishekam of the Mallikarjuna Shiva Lingam with Panchamruta (Milk, Honey, Curd, Ghee, Sugar) and Vibhuti (Holy Ash). Recitation of Sri Rudram and Chamakam. Considered one of the most potent Shiva rituals in existence.',
      booking: 'Booking available at the Devasthanam counter or official website. Devotees can participate in the ritual.'
    },
    kartheeka_masam: {
      name: 'Kartheeka Masam',
      date: 'November / December',
      desc: 'The sacred month of Lord Shiva. Daily deep-night abhishekams. Thousands of devotees offer Deepotsavam (lighting lamps) at Pathala Ganga. Significant crowd inflow throughout the month. Diwali falls within this period and is celebrated with special pujas.'
    },
    ugadi: {
      name: 'Ugadi Celebrations',
      date: 'March/April',
      desc: 'Telugu New Year. Major fest for local pilgrims. Cultural programs at Ganga Sadan.'
    }
  },
  timings: {
    overview: 'Temple opens for Suprabhata Seva at 4:30 AM. Darshan Flow: 6:00 AM – 3:30 PM and 6:00 PM – 9:00 PM.',
    special: 'Sparsha Darshan (touching deity) timings are strictly restricted during festival days.',
    forest_limit: 'All outgoing transit must pass forest checkpoints before 9:00 PM.'
  }
};

/**
 * SRISAILAM SECTOR AI (v3.0 - SOVEREIGN GUIDE)
 * Synchronized with the Universal Mission Knowledge Base (Project DNA).
 * Handles sacred Jyotirlinga logistics and Bhramaramba Shakti Peetha intelligence.
 */
export const chatWithSrisailamAi = async (prompt, status) => {
  const text = prompt.toLowerCase();
  const targetLang = prompt.includes('[LANGUAGE:TE]') ? 'te' : prompt.includes('[LANGUAGE:HI]') ? 'hi' : 'en';
  
  try {
    const projectBriefing = getProjectBriefing();

    const systemPrompt = `You are the SRISAILAM BHRAMARAMBA MALLIKARJUNA MISSION AI. You are an expert on Srisailam pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

    GOLDEN RULES:
    1. Every "explanation" MUST start with "Om Namah Shivaya".
    2. NEVER ask for clarification. ALWAYS give a final direct answer.
    3. If the user says "prasadam", "laddu", "prasad location" → show Prasadam counter on map near Gopuram.
    4. If the user says "show in map [place]" or "location of [place]" → respond with map_commands.
    5. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
    6. ALWAYS include map_commands for any location or navigation question.
    7. FOREST GATE ALERT: All transit must pass forest checkpoints before 9:00 PM.

    SRISAILAM COORDINATES (use for map_commands):
    - Mallikarjuna Temple: [16.0740, 78.8680]
    - Prasadam Counter (Gopuram): [16.0745, 78.8685]
    - Prasadam Route: [[16.0740, 78.8680], [16.0742, 78.8683], [16.0745, 78.8685]]
    - Pathala Ganga Ropeway: [16.0820, 78.8750]
    - Central Locker/Cloak Room: [16.0735, 78.8675]
    - Medical Center: [16.0750, 78.8690]

    FORMAT (JSON):
    {
      "explanation": "Om Namah Shivaya. [your clear direct answer]",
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

    // Post-processing for specific Srisailam commands
    if (text.includes('pathala ganga') || text.includes('ropeway')) {
       if (response.map_commands && response.map_commands.length === 0) {
          response.map_commands.push({ action: 'set_view', center: [16.0820, 78.8750], zoom: 17 });
       }
    }
    
    if (text.includes('darshan') || text.includes('sparsha') || text.includes('gate') || text.includes('infant') || text.includes('laddu') || text.includes('prasadam')) {
       for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan)) {
          const searchKey = key.split('_').join(' ').toLowerCase();
          if (text.includes(searchKey) || (key === 'infant_entry' && text.includes('infant'))) {
             return { ...response, explanation: `Om Namah Shivaya. Sacred Briefing: ${val}` };
          }
       }
       if (text.includes('gate') || text.includes('forest') || text.includes('road')) {
          return { ...response, explanation: `Om Namah Shivaya. Forest Gate Alert: ${SACRED_KNOWLEDGE.logistics.forest_gates}` };
       }
       if (text.includes('laddu') || text.includes('prasadam')) {
          const pi = SACRED_KNOWLEDGE.prasadam_intelligence;
          return { 
             ...response,
             explanation: `Om Namah Shivaya. PRASADAM MISSION: ${pi.FLAGSHIP} are available. ${pi.LOCATION}. ${pi.PAID}. Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}. Wait: ${status.prasadam_metrics?.wait_time || '--'}.`,
             visual_data: { type: 'PRIME', decision: 'GO' }
          };
       }
    }

    return response;
  } catch (e) {
    console.error("Srisailam Sector Disrupted:", e);
    return generateFallback(text, status);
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
  const mantra = lang === 'te' ? 'ఓం నమః శివాయ' : lang === 'hi' ? 'ॐ नमः शिवाय' : 'Om Namah Shivaya';

  // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
  if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
      return {
          explanation: `${mantra}. Sacred Dining Intel: In Srisailam, visit the Devasthanam Annadana Hall or the restaurants near the main temple entry. Limited options available during night hours.`,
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
  
  if (text.includes('weather') || text.includes('rain') || text.includes('hot') || text.includes('temperature')) {
      const w = status.weather || {};
      return {
          explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Clear'}. Temp: ${w.temp || '30'}°C. Forest area might be cooler at night.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('traffic') || text.includes('road') || text.includes('gate')) {
      const t = status.traffic_intelligence || {};
      return {
          explanation: `${mantra}. Transit Synchronicity: Forest Gates: ${SACRED_KNOWLEDGE.logistics.forest_gates}. Main Road: Clear. Expect slow movement at Pathala Ganga ropeway.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  const LOCALIZED = {
    te: {
      briefing: "ఓం నమః శివాయ. పవిత్ర బ్రీఫింగ్: మల్లికార్జున స్వామి ప్రసాదం అందుబాటులో ఉంది.",
      recovery: "ఓం నమః శివాయ. శ్రీశైలం సెక్కర్ 03 మిషన్ లింక్ ప్రస్తుతం అస్థిరంగా ఉంది."
    },
    hi: {
      briefing: "ॐ नमः शिवाय। पवित्र ब्रीफिंग: मल्लिकार्जुन स्वामी प्रसाद उपलब्ध है।",
      recovery: "ॐ नमः शिवाय। श्रीशैलम सेक्टर 03 मिशन लिंक वर्तमान में अस्थिर है।"
    },
    en: {
      briefing: "Om Namah Shivaya. Sacred Briefing: Mallikarjuna Swamy Prasadam is available.",
      recovery: "Om Namah Shivaya. Srisailam Sector 03 Mission Link is currently unstable due to a sacred grid disruption."
    }
  };

  const activeLang = LOCALIZED[lang] ? lang : 'en';

  if (text.includes('laddu') || text.includes('prasadam') || text.includes('prasad')) {
     const pi = sk.prasadam_intelligence;
     return { 
        explanation: `${mantra}. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID}. Projecting route on map!`,
        map_commands: [{ action: 'set_view', center: [16.0745, 78.8685], zoom: 18, label: 'Prasadam Counter' }],
        visual_data: { type: 'PRIME', decision: 'GO' }
     };
  }

  return { 
    explanation: LOCALIZED[activeLang].recovery, 
    map_commands: [{ 
      action: 'set_view', 
      center: [16.0740, 78.8680], 
      zoom: 17,
      label: 'Sector 03 Forest Gate Status',
      id: 'temple'
    }],
    visual_data: { type: 'RECOVERY_MODE', decision: 'CAUTION' } 
  };
};
