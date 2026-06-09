import { callGroqAi, isGroqEnabled } from "./aiProvider";
import { getOptimalVisitWindow } from "./predictionService";
import { MASTER_PROJECT_INTEL, getProjectBriefing } from "./masterMissionIntel";

const hasValidKey = isGroqEnabled();

const GLOBAL_MISSION_GRID = [
  { id: 'temple', name: 'Satyanarayana Swamy Temple (Ratnagiri Hilltop)', coords: [17.281, 82.396], type: 'core' },
  { id: 'vratam_hall', name: 'Mass Vratam Hall Complex', coords: [17.2815, 82.3965], type: 'health' },
  { id: 'cloak_room_ratnagiri', name: 'Ratnagiri Cloak Room (Locker)', coords: [17.2808, 82.3958], type: 'locker' },
  { id: 'toilet_hall', name: 'Vratam Hall Toilet Complex', coords: [17.2818, 82.3968], type: 'toilet' },
  { id: 'medical_point', name: 'Ratnagiri First Aid Center', coords: [17.2812, 82.3962], type: 'health' },
  { id: 'pampa_reservoir', name: 'Pampa Reservoir & Boating', coords: [17.275, 82.390], type: 'waypoint' }
];

const SACRED_KNOWLEDGE = {
  vratam: {
    description: 'Sri Satyanarayana Swamy Vratam. The core pilgrimage ritual for family prosperity.',
    timings: 'Daily 6:00 AM to 5:00 PM. Batches start every 30-45 mins. [Wait: Synchronized via Live Telemetry].',
    cost: 'Special (Rs. 1500), Regular (Rs. 500), Special Premium (Rs. 2000).',
    senior_vratam: 'Senior citizens (65+) can avail a dedicated seating area in the Vratam halls for comfort.'
  },
  darshan: {
    free: 'Sarva Darshan. Hilltop entry. [Wait: Synchronized via Live Telemetry].',
    special: 'Antaralaya Darshan (Rs. 100-200). Allows entry into the inner sanctum.',
    infant_priority: 'Parents with infants (under 1 year) are given priority access to the darshan queue after Vratam.'
  },
  accommodation: {
    'RATNAGIRI_HILLTOP': 'Main Devasthanam guest houses (Prakasham, Mallika). Rs. 400 (Non-AC) to Rs. 1500 (AC). Near main temple.',
    'PAMPA_BASE_CAMP': 'Budget rooms and dormitories near Pampa river. Rs. 200 to Rs. 500. Ideal for large groups.',
    'MASS_VRATAM_HALLS': 'Common seating halls for Vratams. Locker facility available. Rs. 50 per locker.',
    'LOCKERS': 'Cloak rooms are available on the Ratnagiri hilltop near the main temple entry steps. [Node: cloak_room_ratnagiri]'
  },
  transport_intelligence: {
    'PAMPA_GHAT_ROAD': 'Vehicle Toll: Rs. 100. Smooth road access to hilltop. Parking available at Vratam complex.',
    'FESTIVAL_BUS': 'Dedicated shuttle service during Kartik Masam Sundays.'
  },
  prasadam_intelligence: {
    'FLAGSHIP': 'Annavaram Satyanarayana Swamy Wheat Rava Prasadam. Considered one of the most sacred sweets in Andhra Pradesh.',
    'PAID': 'Standard Packet: Rs. 20. Large Tin: Rs. 250.',
    'LOCATION': 'Prasadam counters are near the VQC exits and at the hill-top main office. [Wait: Synchronized via Live Telemetry].',
    'FREE': 'Small portion given for free at the end of each Vratam Batch.'
  },
  logistics: {
    ghat_road: 'Ratnagiri Hill road (3km). Open 5 AM - 10 PM. Toll: Rs. 100 per car.',
    steps: 'Traditional stone stairway (460 steps).',
    pampa_ritual: 'Holy dip in Pampa River before climbing the hill is traditional.'
  },
  facilities: {
    toilets: 'Large toilet complex available within the Mass Vratam Hall area. [Node: toilet_hall]',
    lockers: 'Cloak rooms are available on the Ratnagiri hilltop near the main temple entry steps. [Node: cloak_room_ratnagiri]',
    medical: 'First Aid Center available near the Vratam Hall complex for immediate assistance. [Node: medical_point]',
    lost_found: 'Report to the TTD Help Desk or Main Office at the hill-top.'
  },
  festival_hub: {
    kalyanotsavam: {
      name: 'Satyanarayana Swamy Kalyanotsavam',
      date: 'April/May (Vaishakha Masam)',
      booking_site: 'https://annavaramdevasthanam.nic.in',
      mandate: 'Special mass Vratam batches scheduled. High demand for Nitya Kalyanams. Book through official AP Endowments portal.',
      events: 'Giri Pradakshina, Swamy Vari Kalyanotsavam.'
    },
    karthika_masam: {
      name: 'Karthika Masam Season',
      date: 'October/November',
      desc: 'Most auspicious month. Massive crowds on Mondays. Pampa River bathing is peak during Brahma Muhurtam.'
    }
  },
  timings: {
    overview: 'Temple opens at 5:00 AM and closes at 9:30 PM. Vratam Batches conclude by 5:00 PM.',
    special: 'Brahma Muhurta Darshanam (5 AM - 6 AM) is highly recommended for quietude.',
    vratam_peak: 'Peak Vratam rush: Weekends 8 AM – 11 AM.'
  }
};

/**
 * ANNAVARAM SECTOR AI (v3.0 - SOVEREIGN GUIDE)
 * Synchronized with the Universal Mission Knowledge Base (Project DNA).
 * Handles Satyanarayana Swamy Vratam logistics and Ratnagiri hilltop flow.
 */
export const chatWithAnnavaramAi = async (prompt, status) => {
  const text = prompt.toLowerCase();
  const targetLang = prompt.includes('[LANGUAGE:TE]') ? 'te' : prompt.includes('[LANGUAGE:HI]') ? 'hi' : 'en';
  
  try {
    const projectBriefing = getProjectBriefing();

    const systemPrompt = `You are the ANNAVARAM SATYANARAYANA SWAMY MISSION AI. You are an expert on Annavaram / Ratnagiri pilgrimage. You ALWAYS understand the user's intent even if they type casually, with typos, or in partial sentences.

    GOLDEN RULES:
    1. Every "explanation" MUST start with "Om Namo Satyanarayanaya".
    2. NEVER ask for clarification. ALWAYS give a final direct answer.
    3. If the user says "prasadam", "laddu", "rava prasad" → show Prasadam counter on map near VQC exit.
    4. If the user says "show in map [place]" or "location of [place]" → respond with map_commands.
    5. MULTILINGUAL: If [LANGUAGE:TE] → reply fully in Telugu. If [LANGUAGE:HI] → reply fully in Hindi.
    6. ALWAYS include map_commands for any location or navigation question.

    ANNAVARAM COORDINATES (use for map_commands):
    - Satyanarayana Temple (Ratnagiri Hilltop): [17.281, 82.396]
    - Prasadam Counter (VQC Exit): [17.2808, 82.3958]
    - Prasadam Route: [[17.281, 82.396], [17.2809, 82.3959], [17.2808, 82.3958]]
    - Vratam Hall: [17.2815, 82.3965]
    - Ratnagiri Locker: [17.2808, 82.3958]
    - Medical Point: [17.2812, 82.3962]

    FORMAT (JSON):
    {
      "explanation": "Om Namo Satyanarayanaya. [your clear direct answer]",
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

    if (text.includes('vratam') || text.includes('pooja') || text.includes('crowd') || text.includes('infant') || text.includes('senior') || text.includes('laddu') || text.includes('prasadam') || text.includes('rava')) {
      for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.vratam)) {
          if (text.includes(key.toLowerCase())) return { ...response, explanation: `Om Namo Satyanarayanaya. Vratam Briefing: ${val}` };
      }
      for (const [key, val] of Object.entries(SACRED_KNOWLEDGE.darshan)) {
          if (text.includes(key.toLowerCase()) || (key === 'infant_priority' && text.includes('infant'))) {
             return { ...response, explanation: `Om Namo Satyanarayanaya. Darshan Briefing: ${val}` };
          }
      }
      if (text.includes('laddu') || text.includes('prasadam') || text.includes('rava') || text.includes('prasad')) {
         const pi = SACRED_KNOWLEDGE.prasadam_intelligence;
         return { 
            ...response,
            explanation: `Om Namo Satyanarayanaya. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID} | Live Wait: ${status.prasadam_metrics?.wait_time || '--'}. Projecting route on map!`,
            map_commands: [{ action: 'set_view', center: [17.2808, 82.3958], zoom: 18, label: 'Prasadam Counters' }],
            visual_data: { type: 'PRIME', decision: 'GO' }
         };
      }
      if (response.map_commands && response.map_commands.length === 0) {
        response.map_commands.push({ 
          action: 'set_view', 
          center: [17.2815, 82.3965], 
          zoom: 17,
          label: 'Vratam Live Crowd Status',
          id: 'vratam_hall'
        });
      }
    }

    return response;
  } catch (e) {
    console.error("Annavaram Hub Disrupted:", e);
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
  const mantra = lang === 'te' ? 'ఓం నమో సత్యనారాయణాయ' : lang === 'hi' ? 'ॐ नमो सत्यनारायणाय' : 'Om Namo Satyanarayanaya';

  // MAP-SPECIFIC FALLBACKS (Restaurants, Weather, Traffic)
  if (text.includes('restaurant') || text.includes('food') || text.includes('eat') || text.includes('hungry') || text.includes('hotel')) {
      return {
          explanation: `${mantra}. Sacred Dining Intel: In Annavaram, visit the Devasthanam Annadana Hall on Ratnagiri hill. For restaurants, small eateries are available near the railway station and hill base.`,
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
          explanation: `${mantra}. Meteorological Pulse: Condition: ${w.condition || 'Clear'}. Temp: ${w.temp || '29'}°C. The Pampa reservoir area is breezy. Dress comfortably for the climb.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  if (text.includes('traffic') || text.includes('road') || text.includes('pampa')) {
      const t = status.traffic_intelligence || {};
      return {
          explanation: `${mantra}. Transit Synchronicity: NH16 Bypass: Clear. Hill Road: Active. Pampa Reservoir area: Stable movement.`,
          visual_data: { type: 'INFO', decision: 'GO' }
      };
  }

  const LOCALIZED = {
    te: {
      briefing: `ఓం నమో సత్యనారాయణాయ. పవిత్ర బ్రీఫింగ్: అన్నవరం గోధుమ రవ్వ ప్రసాదం అందుబాటులో ఉంది. [లైవ్ స్థితి: ${status.prasadam_metrics?.stock_status || 'సింక్ అవుతోంది'}]`,
      recovery: "ఓం నమో సత్యనారాయణాయ. అన్నవరం సెక్కర్ 05 మిషన్ లింక్ ప్రస్తుతం అస్థిరంగా ఉంది. నేను మీ రత్నగిరి మిషన్ కమాండర్."
    },
    hi: {
      briefing: `ॐ नमो सत्यनारायणाय। पवित्र ब्रीफिंग: अन्नवरम गेहूं रवा प्रसाद उपलब्ध है। [लाइव स्थिति: ${status.prasadam_metrics?.stock_status || 'सिंक हो रहा है'}]`,
      recovery: "ॐ नमो सत्यनारायणाय। अन्नवरम सेक्टर 05 मिशन लिंक वर्तमान में अस्थिर है। मैं आपका रत्नागिरी मिशन कमांडर हूं।"
    },
    en: {
      briefing: `Om Namo Satyanarayanaya. Sacred Briefing: Annavaram Wheat Rava Prasadam is available. [Live Status: ${status.prasadam_metrics?.stock_status || 'Syncing'}]`,
      recovery: "Om Namo Satyanarayanaya. Annavaram Sector 05 Mission Link is currently unstable due to a sacred grid disruption. I am your Ratnagiri Mission Commander."
    }
  };

  const activeLang = LOCALIZED[lang] ? lang : 'en';

  if (text.includes('laddu') || text.includes('prasadam') || text.includes('rava') || text.includes('prasad')) {
     const pi = sk.prasadam_intelligence;
     return { 
        explanation: `${mantra}. 🙏 PRASADAM MISSION: ${pi.FLAGSHIP} | ${pi.LOCATION} | ${pi.PAID}. Projecting route on map!`,
        map_commands: [{ action: 'set_view', center: [17.2808, 82.3958], zoom: 18, label: 'Prasadam Rava Counters' }],
        visual_data: { type: 'PRIME', decision: 'GO' }
     };
  }

  return {
    explanation: LOCALIZED[activeLang].recovery,
    map_commands: [{ 
      action: 'set_view', 
      center: [17.2815, 82.3965], 
      zoom: 17,
      label: 'Vratam Live Crowd Status',
      id: 'vratam_hall'
    }],
    visual_data: { type: 'RECOVERY', decision: 'CAUTION' }
  };
};
