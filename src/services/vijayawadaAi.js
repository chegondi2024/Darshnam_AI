import { callGroqAi, isGroqEnabled } from "./aiProvider";
import { getOptimalVisitWindow } from "./predictionService";
import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
  { id: 'temple', name: 'Kanaka Durga Temple', coords: [16.5153, 80.6050], type: 'core' },
  { id: 'mukha_mandapam', name: 'Mukha Mandapam Entry', coords: [16.5150, 80.6045], type: 'queue' },
  { id: 'durga_ghat', name: 'Durga Ghat (Bathing)', coords: [16.5135, 80.6065], type: 'waypoint' },
  { id: 'prakasam_barrage', name: 'Prakasam Barrage', coords: [16.5065, 80.6045], type: 'waypoint' },
  { id: 'cloak_room', name: 'Hillbase Cloak Room (Locker)', coords: [16.5138, 80.6060], type: 'locker' },
  { id: 'toilet_hilltop', name: 'Hilltop Toilet Complex', coords: [16.5158, 80.6055], type: 'toilet' },
  { id: 'railway_station', name: 'Vijayawada Junction', coords: [16.5186, 80.6206], type: 'station' },
  { id: 'bus_stand', name: 'PNBS Bus Station', coords: [16.5100, 80.6150], type: 'transit' },
  { id: 'priority_counter', name: 'Senior Citizen Counter', coords: [16.5155, 80.6052], type: 'health' },
  { id: 'medical_center', name: 'Indrakeeladri Hospital', coords: [16.5140, 80.6055], type: 'health' }
];

const SACRED_KNOWLEDGE = {
  darshan: {
    dharma: 'Free Dharma Darshanam. Queue starts near Durga Ghat. [Wait: Synchronized via Live Telemetry].',
    mukhamandapam: 'Rs. 100 ticket. Faster entry through Mukha Mandapam. [Wait: Synchronized via Live Telemetry].',
    antaralayam: 'Rs. 300 / Rs. 500 ticket. Closest darshan to the deity. Highly restricted slots.',
    swarupa: 'VVIP / Protocol Darshan for special guests and donors.',
    senior_citizen_prioroty: 'FREE lift access and separate queue for seniors (65+). Arrive at the hilltop lift area with ID Proof.',
    infant_entry: 'Parents with infants (under 1 year) are prioritized in the Mukhamandapam line.'
  },
  accommodation: {
    'HILLTOP_GH': 'Limited Devasthanam guest houses at hilltop. Rs. 500 (Non-AC), Rs. 1000 (AC). Book at main office.',
    'MADHAVADHARA': 'Devasthanam accommodation near hill base. Rs. 300 to Rs. 800. Multiple room categories available.',
    'PRIVATE_HOTELS': 'Numerous hotels on MG Road and near Prakasam Barrage. Range from Rs. 1000 to Rs. 5000+.',
    'LOCKERS': 'Cloak rooms are available at the hill-base near Durga Ghat. [Node: cloak_room]'
  },
  transport_intelligence: {
    'FREE_BUS': 'Free Devasthanam bus service from Durga Ghat (Hill base) to Hilltop Temple every 10 mins.',
    'LIFT': 'Free lift and separate queue for seniors (65+). Show ID Proof at the hilltop lift area.'
  },
  bhavani_deeksha: {
    'MALA_DHARANA': '41-day austerity period (Mandala Deeksha) or 21-day (Ardh Mandala). Red clothing mandatory.',
    'STRICTURES': 'Strict vegetarian diet, celibacy, sleeping on floor, and daily temple visits.',
    'VIRAMANA': 'Relinquishment held in December (Dhanurmasam). Massive crowd at Indrakeeladri. Giri Pradakshina (12km) is mandatory.',
    'IRUMUUDI': 'Devotees carry a sacred bundle on their head during relinquishment.'
  },
  navaratri_intelligence: {
    'DASARA': '10-day Grand Festival. Over 10 lakh pilgrims visit. Queue lines extend up to 2km on Canal Road.',
    'KUMARIKA_PUJA': 'Occurs during Navaratri. Special worship of young girls as forms of the Goddess.',
    'TEPPOUTSAVAM': 'Grand boat procession of the deities in the Krishna River on Vijaya Dasami evening.'
  },
  sevas: {
    suprabhata: 'Suprabhata Seva (4:00 AM). Awakening ritual for Goddess Kanaka Durga. Extremely auspicious start to the day.',
    kumkumarchana: 'Special Kumkuma Archana performed in the mandapam. Particularly sacred for women devotees seeking the Goddess\u2019s blessings for family welfare.',
    khadgamala: 'Recitation of Khadgamala Stotram (Tantric scripture of 1000 names) while performing archana. One of the most powerful rituals at Indrakeeladri.',
    chandi_homam: 'Grand Chandi Homam fire ritual (8:30 AM). Performed with 108/1008 ahutis (oblations) for protection from negative forces and for universal prosperity. Special batches on Fridays and Ashtami.'
  },
  prasadam_intelligence: {
    'FLAGSHIP': 'Pulihora (Tamarind Rice) and Laddu. Highly rated for quality.',
    'PAID': 'Laddu: Rs. 20 each. Pulihora: Rs. 10 per packet.',
    'LOCATION': 'Prasadam counters are located near the exit gate of the hilltop complex. [Wait: Synchronized via Live Telemetry].',
    'FREE': 'Anna Prasadam (Meals) provided at the dedicated Annadana Hall.'
  },
  logistics: {
    free_bus: 'Free TTD/Devasthanam bus service from Durga Ghat (Hill base) to Hilltop Temple. Running every 10 mins.',
    lift: 'Lift facilities available for senior citizens (65+) and disabled to reach the main temple level. Show Age Proof at Lift counter.',
    anna_prasadam: 'Free meals (Annadanam) provided at the hilltop complex (10 AM to 10 PM).',
    parking: 'Limited parking at hilltop. Recommend parking at PNBS or near Durga Ghat.',
    festivals: 'Dasara (Navaratri) is the main 10-day festival. Goddess takes a different avatar each day (Saptaswarna, Vijayalakshmi, Mahishasura Mardini, etc). Over 10 lakh pilgrims. Teppotsavam (Boat festival) occurs on Vijaya Dasami evening in the Krishna River \u2014 a grand spectacle. Shakambari festival: Deity decorated with vegetables. Kartika Masam and Ugadi are also major events.',
    friday_rush: 'CRITICAL: Friday is the sacred day of the Goddess. Crowds triple vs. other days. Queue wait time can reach 8 hours. Arrive before 5 AM on Fridays.'
  },
  facilities: {
    toilets: 'Hilltop Toilet Complex located near the exit gate. [Node: toilet_hilltop]',
    lockers: 'Cloak rooms are available at the hill-base near Durga Ghat. [Node: cloak_room]',
    med_bay: 'Indrakeeladri Govt Hospital provides medical SOS near the temple entry. [Node: medical_center]',
    lost_found: 'Inquire at the Devasthanam office near Mukha Mandapam.'
  },
  timings: {
    overview: 'Temple opens at 4:00 AM (Suprabhata Seva) and closes at 10:00 PM. Dharma Darshan Flow: 6:00 AM – 9:00 PM.',
    special: 'Friday Abhishekam (5 AM - 7 AM). VIP slots usually 11 AM - 1 PM.',
    best_time: 'Shortest wait: Weekdays 1:00 PM – 3:00 PM or after 8:00 PM.'
  },
  emergency_realism: {
    darshan_experience: [
      'Darshan Speed: Extremely fast. Security pushes for quick movement near the sanctum.',
      'Hill Fatigue: Climbing Indrakeeladri by steps is physically taxing. Many elders struggle.',
      'Friday Rush: Friday is dedicated to the Goddess; crowds triple. Wait time can hit 8 hours.'
    ],
    emergency_realism: [
      'Medical Access: Steep stairs make medical access difficult. Use the lift area for help.',
      'Lost & Found: Crowd density near entry gates leads to companion separation.'
    ]
  }
};

export const chatWithVijayawadaAi = async (prompt, status) => {
  const langMatch = prompt.match(/\[LANGUAGE:(\w+)\]/i);
  const targetLang = langMatch ? langMatch[1].toLowerCase() : 'en';
  const text = prompt.toLowerCase().replace(/\[user_coords:[^\]]+\]/, '').replace(/\[language:[^\]]+\]/i, '').replace(/[^\w\s]/g, ' ').replace(/-/g, ' ');

  const LOCALIZED_MANTRAS = {
     en: 'Om Namo Durgaye',
     hi: 'ॐ नमो दुर्गाये',
     te: 'ఓం నమో దుర్గాయే'
  };
  const mantra = LOCALIZED_MANTRAS[targetLang] || LOCALIZED_MANTRAS.en;

    try {
      const projectBriefing = getProjectBriefing();
      const systemPrompt = `You are the VIJAYAWADA KANAKA DURGA MISSION AI. You are an expert on Vijayawada / Indrakeeladri pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

      GOLDEN RULES:
      1. Every "explanation" MUST start with "${mantra}".
      2. NEVER ask for clarification. ALWAYS give a final direct answer.
      3. If the user says "prasadam", "laddu", "pulihora", "prasad location" → show Prasadam counter on map.
      4. If the user says "show in map [place]" or "location of [place]" → respond with map_commands.
      5. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
      6. ALWAYS include map_commands for any location or navigation question.

      VIJAYAWADA COORDINATES (use for map_commands):
      - Kanaka Durga Temple: [16.5153, 80.6050]
      - Prasadam Counter: [16.5148, 80.6042]
      - Prasadam Route: [[16.5153, 80.6050], [16.5150, 80.6046], [16.5148, 80.6042]]
      - Mukha Mandapam Entry: [16.5150, 80.6045]
      - Cloak Room/Locker: [16.5138, 80.6060]
      - Vijayawada Junction (Railway): [16.5186, 80.6206]
      - PNBS Bus Station: [16.5100, 80.6150]
      - Medical Center: [16.5140, 80.6055]
      - Senior Citizen Counter: [16.5155, 80.6052]

      FORMAT (JSON):
      {
        "explanation": "${mantra}. [your clear direct answer]",
        "map_commands": [{"action": "draw_route", "points": [[lat,lng],...], "zoom": 17} OR {"action": "set_view", "center": [lat,lng], "zoom": 17, "label": "Place Name"}],
        "visual_data": { "type": "NAVIGATOR_HUB | INFO | PRIME", "decision": "GO|CAUTION|AVOID" }
      }`;

    const context = `
      PROJECT DNA: ${projectBriefing}
      Tactical Intelligence: ${JSON.stringify(SACRED_KNOWLEDGE)}
      Mission Grid: ${JSON.stringify(GLOBAL_MISSION_GRID)}
      METEO_DATA: ${JSON.stringify(status.weather)}
      Live Status: ${JSON.stringify(status)}`;

    const response = await callGroqAi({
      systemPrompt,
      userContext: context,
      userPrompt: prompt
    });

    // Parser for map commands (enhancing response if needed)
    if (text.includes('route') || text.includes('navigate')) {
      const fromNode = GLOBAL_MISSION_GRID.find(n => text.includes(n.id) || text.includes(n.name.toLowerCase()));
      if (fromNode && response.map_commands.length === 0) {
        response.map_commands.push({ action: 'draw_route', points: [[16.5186, 80.6206], [16.5150, 80.6100], fromNode.coords], zoom: 17 });
      }
    }

    return response;
  } catch (e) {
    console.error("Groq Failure, using fallback:", e);
    return generateFallback(text, status);
  }

  return generateFallback(text, status);
};

const generateFallback = (query, status, mantra = 'Om Namo Durgaye') => {
  const sk = SACRED_KNOWLEDGE;
  
  // Extract coordinates from either [ASK_MAP: lat=X, lng=Y] or [user_coords: X, Y]
  let userCoords = null;
  const askMapMatch = query.match(/\[ASK_MAP:\s*lat=([\d.]+),\s*lng=([\d.]+)\]/);
  const coordsMatch = query.match(/\[user_coords:\s*([\d.]+),\s*([\d.]+)\]/);
  if (askMapMatch) userCoords = [parseFloat(askMapMatch[1]), parseFloat(askMapMatch[2])];
  else if (coordsMatch) userCoords = [parseFloat(coordsMatch[1]), parseFloat(coordsMatch[2])];

  const text = query.toLowerCase().replace(/\[ASK_MAP:[^\]]+\]/, '').replace(/\[user_coords:[^\]]+\]/, '').replace(/\[language:[^\]]+\]/i, '').replace(/[^\w\s]/g, ' ').replace(/-/g, ' ');

  // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
  if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
      return {
          explanation: `${mantra}. Sacred Dining Intel: In Vijayawada, visit the Devasthanam Annadana Hall for free meals. For regional specialties, try restaurants along the MG Road or canal road.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }
  
  if (text.includes('weather') || text.includes('rain') || text.includes('hot') || text.includes('temperature')) {
      const w = status.weather || {};
      return {
          explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Normal'}. Temp: ${w.temp || '32'}°C. Comfort: ${w.comfort || 'Warm'}. Recommend the hill-top free bus for transit.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('traffic') || text.includes('road') || text.includes('canal')) {
      const t = status.traffic_intelligence || {};
      return {
          explanation: `${mantra}. Transit Synchronicity: Canal Road: ${t.up_ghat?.status || 'Active'}. Pamba Flow: Stable. Toll Wait: ${t.toll_wait || '10m'}.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('sos') || text.includes('emergency') || text.includes('help') || text.includes('report') || text.includes('lost') || text.includes('medical')) {
    let category = 'GENERAL_ALERT';
    let urgency = 'P3';
    let advice = "Om Namo Durgaye. Alert received. Contact Devastanam staff at the nearest counter.";

    if (text.includes('lost') || text.includes('child')) {
      category = 'LOST_PERSON'; urgency = 'P1';
      advice = "CRITICAL: Reporting Lost Person. Head to the Main Help Desk near the mukha mandapam.";
    } else if (text.includes('medical') || text.includes('chest') || text.includes('breath')) {
      category = 'MEDICAL'; urgency = 'P1_CRITICAL';
      advice = "CRITICAL: Medical Emergency. Contact 108 or Indrakeeladri Hospital: 0866-2423800.";
    }

    return {
      explanation: `🚨 EMERGENCY PROTOCOL: ${category} (${urgency}). ${advice}`,
      visual_data: { type: 'EMERGENCY_SOS', decision: 'CAUTION', report: { category, urgency } },
      map_commands: [{ action: 'set_view', center: [16.5140, 80.6055], zoom: 18, label: 'Indrakeeladri Medical SOS' }]
    };
  }

  if (text.includes('senior') || text.includes('old age')) {
    return {
      explanation: `${mantra}. PRIORITY MISSION: Senior Citizen access available. Use the lift facility at the hill top.`,
      map_commands: [{ action: "set_view", center: [16.5155, 80.6052], zoom: 18, label: 'Senior Citizen Lift Counter' }],
      visual_data: { type: 'PRIME', decision: 'GO' }
    };
  }

  if (text.includes('darshan') || text.includes('ticket') || text.includes('antaralayam') || text.includes('mukhamandapam')) {
    for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan)) {
      if (text.includes(key.toLowerCase())) return { explanation: `${mantra}. ${val}`, visual_data: { type: 'INFO', decision: 'GO' } };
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
      return { explanation: `${mantra}. I am here to help you navigate this sacred hub. How can I assist you today?`, visual_data: { type: 'INFO', decision: 'GO' } };
  }

  if (text.includes('laddu') || text.includes('prasadam') || text.includes('pulihora') || text.includes('sweet') || text.includes('prasad')) {
     const pi = sk.prasadam_intelligence;
     return { 
        explanation: `${mantra}. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID} | Live Wait: ${status.prasadam_metrics?.wait_time || '--'}. Projecting route on map now!`,
        map_commands: [{ action: 'set_view', center: [16.5148, 80.6042], zoom: 18, label: 'Prasadam Counters' }],
        visual_data: { type: 'PRIME', decision: 'GO' }
     };
  }

  if (text.includes('route') || text.includes('how to go') || text.includes('navigation')) {
    return {
      explanation: `${mantra}. Projecting Tactical Route. Moving from Transit Hub to Hill Top Temple.`,
      map_commands: [{ action: 'draw_route', points: [[16.5150, 80.6050], [16.5140, 80.6000]], zoom: 16, label: 'Tactical Transit Path' }],
      visual_data: { type: 'NAVIGATOR_HUB', decision: 'GO' }
    };
  }

  if (text.includes('best time') || text.includes('when to visit') || text.includes('predict') || text.includes('tomorrow') || text.includes('crowd') || text.includes('waiting')) {
    const window = getOptimalVisitWindow('vijayawada');
    return {
      explanation: `Om Namo Durgaye. PREDICTIVE MISSION ACTIVE: The optimal window for Darshan at Indrakeeladri is ${window.startTime} to ${window.endTime}. AI Analysis shows a potential ${window.savingPercent}% reduction in wait times. Status: ${window.status}. Join the queue early!`,
      visual_data: { type: 'PREDICTION_HUB', decision: window.intensity < 0.4 ? 'GO' : 'CAUTION', window }
    };
  }

  return {
    explanation: `${mantra}. Vijayawada Sector 02 Mission Link is currently unstable due to a sacred grid disruption. I am your Indrakeeladri Mission Commander. Tactical telemetry is still active on your HUD.`,
    map_commands: [{ 
      action: 'set_view', 
      center: [16.5153, 80.6050], 
      zoom: 17,
      label: 'Sector 02 Live Crowd Status',
      id: 'temple'
    }],
    visual_data: { type: 'RECOVERY_MODE', decision: 'CAUTION' }
  };
};
