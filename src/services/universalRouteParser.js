/**
 * UNIVERSAL ROUTE PARSER (V1.0)
 * Detects "X to Y" navigation intent in any language and resolves coordinates.
 * Supports pilgrimage hubs + major Indian cities via Nominatim geocoding.
 */

// Known hub + city coordinates (no network needed for these)
const KNOWN_LOCATIONS = {
  // Pilgrimage Hubs
  tirupati:      [13.6833, 79.3474],
  tirumala:      [13.6833, 79.3474],
  venkateswara:  [13.6833, 79.3474],
  vijayawada:    [16.5193, 80.6080],
  kanaka:        [16.5153, 80.6050],
  durga:         [16.5153, 80.6050],
  srisailam:     [16.0740, 78.8680],
  mallikarjuna:  [16.0740, 78.8680],
  simhachalam:   [17.7665, 83.2505],
  narasimha:     [17.7665, 83.2505],
  annavaram:     [17.2810, 82.3960],
  satyanarayana: [17.2810, 82.3960],
  sabarimala:    [9.4326, 77.0910],
  ayyappa:       [9.4326, 77.0910],
  madurai:       [9.9195, 78.1193],
  meenakshi:     [9.9195, 78.1193],
  varanasi:      [25.3109, 83.0107],
  kashi:         [25.3109, 83.0107],
  banaras:       [25.3109, 83.0107],
  puri:          [19.8049, 85.8179],
  jagannath:     [19.8049, 85.8179],
  kedarnath:     [30.7352, 79.0669],
  badrinath:     [30.7433, 79.4938],
  somnath:       [20.8880, 70.4010],
  dwarka:        [22.2442, 68.9685],
  dwarkadhish:   [22.2442, 68.9685],
  rameshwaram:   [9.2881, 79.3174],
  ujjain:        [23.1760, 75.7885],
  mahakal:       [23.1760, 75.7885],
  omkareshwar:   [22.2458, 76.1471],
  trimbakeshwar: [19.9322, 73.5312],
  bhimashankar:  [19.0720, 73.5358],
  grishneshwar:  [20.0253, 75.1687],
  vaidyanath:    [24.4925, 86.6977],
  nageshwar:     [22.3355, 69.0768],
  kanyakumari:   [8.0883, 77.5385],
  thanjavur:     [10.7828, 79.1318],
  brihadeeswara: [10.7828, 79.1318],
  amritsar:      [31.6200, 74.8765],
  golden_temple: [31.6200, 74.8765],
  vaishno_devi:  [33.0308, 74.9490],
  shirdi:        [19.7645, 74.4762],
  pandharpur:    [17.6713, 75.3323],
  guru_vayur:    [10.5950, 76.0385],
  gaurikund:     [30.6500, 79.0300],
  'base camp':   [30.7320, 79.0640],
  ayodhya:       [26.7922, 82.1998],
  ram_janmabhoomi: [26.7950, 82.1950],
  mathura:       [27.4924, 77.6737],
  vrindavan:     [27.5706, 77.6851],
  banke_bihari:  [27.5815, 77.6865],
  bhadrachalam:  [17.6710, 80.8900],
  gaya:          [24.7914, 85.0002],
  tiruvannamalai: [12.2319, 79.0677],
  annamalaiyar:  [12.2319, 79.0677],
  arunachala:    [12.2319, 79.0677],
  hampi:         [15.3350, 76.4600],
  virupaksha:    [15.3350, 76.4600],
  kanchi:        [12.8342, 79.7036],
  tiruchendur:   [8.4965, 78.1278],
  palani:        [10.4475, 77.5215],
  kalahasti:     [13.7498, 79.7034],
  lepakshi:      [13.8034, 77.6105],
  ahobilam:      [15.1328, 78.7180],
  mantralayam:   [15.9400, 77.4200],
  srisailam:     [16.0740, 78.8680],
  pashupatinath: [27.7104, 85.3486], // Nepal but highly relevant
  kamakhya:      [26.1661, 91.7067],
  konark:        [19.8876, 86.0945],
  sun_temple:    [19.8876, 86.0945],
  siddhivinayak: [19.0163, 72.8302],
  mumbadevi:     [18.9515, 72.8258],
  dakshineswar:  [22.6550, 88.3575],
  kalighat:      [22.5204, 88.3421],
  belur_math:    [22.6324, 88.3547],
  lingaraj:      [20.2382, 85.8338],
  padmanabhaswamy: [8.4830, 76.9436],
  attukal:       [8.4680, 76.9535],
  kamakshi:      [12.8415, 79.7025],
  kanchipuram:   [12.8415, 79.7025],
  varadaraja:    [12.8190, 79.7245],
  ekambareswarar: [12.8475, 79.6995],
  murudeshwar:   [14.0940, 74.4848],
  gokarna:       [14.5444, 74.3185],
  mahabaleshwar: [14.5444, 74.3185],
  kollur:        [13.8655, 74.8118],
  dharmasthala:  [12.9460, 75.3850],
  kukke:         [12.6635, 75.6175],
  subramanya:    [12.6635, 75.6175],
  sravanabelagola: [12.8570, 76.4865],
  gomateshwara:  [12.8570, 76.4865],
  melukote:      [12.6655, 76.6555],
  halebidu:      [13.2135, 75.9935],
  belur:         [13.1625, 75.8595],

  // Major Indian Cities
  chennai:       [13.0827, 80.2707],
  madras:        [13.0827, 80.2707],
  hyderabad:     [17.3850, 78.4867],
  cyberabad:     [17.4401, 78.3489],
  bangalore:     [12.9716, 77.5946],
  bengaluru:     [12.9716, 77.5946],
  mumbai:        [19.0760, 72.8777],
  bombay:        [19.0760, 72.8777],
  delhi:         [28.6139, 77.2090],
  'new delhi':   [28.6139, 77.2090],
  kolkata:       [22.5726, 88.3639],
  calcutta:      [22.5726, 88.3639],
  pune:          [18.5204, 73.8567],
  ahmedabad:     [23.0225, 72.5714],
  jaipur:        [26.9124, 75.7873],
  lucknow:       [26.8467, 80.9462],
  nagpur:        [21.1458, 79.0882],
  visakhapatnam: [17.6868, 83.2185],
  vizag:         [17.6868, 83.2185],
  guntur:        [16.3067, 80.4365],
  nellore:       [14.4426, 79.9865],
  kurnool:       [15.8281, 78.0373],
  kadapa:        [14.4674, 78.8241],
  ongole:        [15.5057, 80.0499],
  rajahmundry:   [17.0005, 81.8040],
  kakinada:      [16.9891, 82.2475],
  eluru:         [16.7107, 81.0952],
  nandyal:       [15.4786, 78.4836],
  chittoor:      [13.2172, 79.1003],
  palakollu:     [16.5153, 81.7284],
  coimbatore:    [11.0168, 76.9558],
  trichy:        [10.7905, 78.7047],
  salem:         [11.6643, 78.1460],
  pondicherry:   [11.9416, 79.8083],
  goa:           [15.2993, 74.1240],
  mangalore:     [12.9141, 74.8560],
  mysore:        [12.2958, 76.6394],
  hubli:         [15.3647, 75.1240],
  belgaum:       [15.8497, 74.4977],
  'bhubaneswar': [20.2961, 85.8245],
  cuttack:       [20.4625, 85.8828],
  raipur:        [21.2514, 81.6296],
  bhopal:        [23.2599, 77.4126],
  indore:        [22.7196, 75.8577],
  surat:         [21.1702, 72.8311],
  rajkot:        [22.3039, 70.8022],
  amritsar:      [31.6340, 74.8723],
  chandigarh:    [30.7333, 76.7794],
  dehradun:      [30.3165, 78.0322],
  haridwar:      [29.9457, 78.1642],
  rishikesh:     [30.0869, 78.2676],
  'jammu':       [32.7266, 74.8570],
  srinagar:      [34.0837, 74.7973],
  guwahati:      [26.1445, 91.7362],
  patna:         [25.5941, 85.1376],
  ranchi:        [23.3441, 85.3096],
  'port blair':  [11.6234, 92.7265],

  // --- REGIONAL SCRIPT TRANSLITERATIONS ---
  // Telugu
  'తిరుపతి': [13.6833, 79.3474],
  'తిరుమల': [13.6833, 79.3474],
  'విజయవాడ': [16.5193, 80.6080],
  'శ్రీశైలం': [16.0740, 78.8680],
  'సింహాచలం': [17.7665, 83.2505],
  'అన్నవరం': [17.2810, 82.3960],
  'శబరిమల': [9.4326, 77.0910],
  'మధురై': [9.9195, 78.1193],
  'కాశీ': [25.3109, 83.0107],
  'వారణాసి': [25.3109, 83.0107],
  'పూరి': [19.8049, 85.8179],
  'జగన్నాథ్': [19.8049, 85.8179],
  'కేదార్‌నాథ్': [30.7352, 79.0669],
  'బద్రీనాథ్': [30.7433, 79.4938],
  'సోమనాథ్': [20.8880, 70.4010],
  'ద్వారక': [22.2442, 68.9685],
  'హైదరాబాద్': [17.3850, 78.4867],
  'బెంగళూరు': [12.9716, 77.5946],
  'చెన్నై': [13.0827, 80.2707],
  'ముంబై': [19.0760, 72.8777],
  'ఢిల్లీ': [28.6139, 77.2090],
  'కోల్‌కతా': [22.5726, 88.3639],

  // Hindi
  'तिरुपति': [13.6833, 79.3474],
  'तिरुमला': [13.6833, 79.3474],
  'विजयवाड़ा': [16.5193, 80.6080],
  'श्रीशैलम': [16.0740, 78.8680],
  'सिंहचलम': [17.7665, 83.2505],
  'अन्नावरम': [17.2810, 82.3960],
  'सबरीमाला': [9.4326, 77.0910],
  'मदुरै': [9.9195, 78.1193],
  'काशी': [25.3109, 83.0107],
  'वाराणसी': [25.3109, 83.0107],
  'पुरी': [19.8049, 85.8179],
  'जगन्नाथ': [19.8049, 85.8179],
  'केदारनाथ': [30.7352, 79.0669],
  'बद्रीनाथ': [30.7433, 79.4938],
  'सोमनाथ': [20.8880, 70.4010],
  'द्वारका': [22.2442, 68.9685],
  'हैदराबाद': [17.3850, 78.4867],
  'बैंगलोर': [12.9716, 77.5946],
  'बेंगलुरु': [12.9716, 77.5946],
  'चेन्नई': [13.0827, 80.2707],
  'मुंबई': [19.0760, 72.8777],
  'दिल्ली': [28.6139, 77.2090],
  'कोलकाता': [22.5726, 88.3639],
};

// Telugu/Hindi keyword aliases for "to"
const TO_PATTERNS = [
  /\bto\b/i,
  /\bకి\b|\bకు\b|\bకి\b/u,      // Telugu "ki/ku"
  /\bse\b|\bसे\b/u,              // Hindi "se"
  /\bnundi\b|\bనుండి\b/u,        // Telugu "nundi"
  /→|➜|➔/,
];

// Extract "from" and "to" location names from user text
const parseFromTo = (text) => {
  let clean = text
    .replace(/\[ASK_MAP[^\]]*\]/gi, '')
    .replace(/\[LANGUAGE:[^\]]*\]/gi, '')
    .toLowerCase()
    .trim();

  // Strip Telugu/Hindi/English map/route verbs and phrases from start/end
  clean = clean
    .replace(/^(?:షో\s+మీ|show\s+me|నావిగేట్|నావిగేట్\s+టు|దారి|రూట్|చూపించు|వెళ్ళు|గో\s+టు|go\s+to|route\s+to|navigate\s+to|show\s+route\s+from|from)\s+/g, '')
    .replace(/\s+(?:ఇన్\s+మ్యాప్స్|మ్యాప్స్\s+లో|మ్యాప్\s+లో|యొక్క\s+దారి|యొక్క\s+రూట్|దారి|రూట్|మ్యాప్|మ్యాప్స్|in\s+maps|on\s+map|map|route|path|road)$/g, '');

  // 1. "From X to Y" / "X నుండి Y కి" / "X టు Y" patterns
  const patterns = [
    /(.+?)\s+(?:to|టు|నుండి|se|సే|కి|కు|तक|को|→|➜|➔)\s+(.+?)(?:\s+route|\s+map|\s+path|\s+road|$)/i,
    /(.+?)\s+(?:to|టు|నుండి|se|సే|కి|కు|तक|को|→|➜|➔)\s+(.+)/i,
  ];

  for (const re of patterns) {
    const m = clean.match(re);
    if (m) {
      const from = m[1].trim();
      const to = m[2].trim();
      if (from && to && from !== 'show' && from !== 'route' && from !== 'navigate' && from !== 'చూపించు') {
        return { from, to };
      }
    }
  }

  // 2. Single Destination Match ("route to X", "navigate to X", "go to X", "X చూపించు")
  const singleMatch = clean.match(/(?:route to|navigate to|go to|show (?:me )?route to|take me to|take to|నావిగేట్\s+టు|వెళ్ళు|చూపించు|రూట్)\s+(.+)/i);
  if (singleMatch) {
    return { from: 'current', to: singleMatch[1].replace(/^(?:the|to|at)\s+/i, '').trim() };
  }

  // Single word backup for hubs/cities
  const words = clean.split(/\s+/);
  if (words.length === 1 && KNOWN_LOCATIONS[words[0]]) {
    return { from: 'current', to: words[0] };
  }

  return null;
};

// Extract "hub" focus intent (e.g., "open vijayawada hub")
const parseHubFocus = (text) => {
  const clean = text.toLowerCase().trim();
  
  // If it explicitly asks for "hub", "sector", or "grid", match it regardless of verb
  if (/\b(hub|sector|grid)\b/i.test(clean)) {
    const m = clean.match(/(?:open|show|focus on|view|go to|navigate to|go|switch to)\s+(?:the\s+)?(.+?)\s+(?:hub|sector|grid)/i);
    if (m) return m[1].trim();
  }
  
  // Otherwise, only match for explicit hub commands (excluding routing verbs like navigate/go)
  const m = clean.match(/(?:open|show|focus on|view|switch to)\s+(?:the\s+)?(.+?)(?:\s+hub|\s+sector|\s+grid|$)/i);
  if (m) {
    const hub = m[1].trim();
    if (hub && hub.length > 2 && hub !== 'show' && hub !== 'route') {
      return hub;
    }
  }
  return null;
};

// The application now relies solely on open APIs (Nominatim) for geocoding.
// Removed Google Maps API key handling and related fallback.
// GOOGLE_MAPS_API_KEY and geocodeWithGoogle have been omitted to avoid external API keys.

const geocodeWithNominatim = async (query) => {
  if (!query) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Darshnam_AI_App'
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const lat = Number(item.lat);
        const lon = Number(item.lon);
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          return [lat, lon];
        }
      }
    }
  } catch (err) {
    console.warn('[universalRouteParser] Nominatim geocode failed:', err.message);
  }
  return null;
};

// Resolve a location name string to [lat, lng]
const resolveLocation = async (name) => {
  if (!name) return null;
  const lower = name.toLowerCase().trim();

  // 1. Direct match
  if (KNOWN_LOCATIONS[lower]) return KNOWN_LOCATIONS[lower];

  // 2. Normalize and check (remove 'the', replace spaces with underscores)
  const normalized = lower.replace(/^(?:the|a|an)\s+/i, '').replace(/\s+/g, '_');
  if (KNOWN_LOCATIONS[normalized]) return KNOWN_LOCATIONS[normalized];

  // 3. Multi-word specific query: try Nominatim first before partial match on broad city keys
  const hasSpecificWords = /\b(airport|railway|station|bus|hotel|restaurant|hospital|mall|market|street|road|junction|temple|near|beside|opposite|fort|palace|lake|garden|beach|park|college|university|school|museum|zoo|flyover|chowk|bypass)\b/i.test(lower);
  
  if (hasSpecificWords || lower.split(/\s+/).length > 1) {
    const geo = await geocodeWithNominatim(name);
    if (geo) return geo;
  }

  // 4. Partial match
  for (const [key, coords] of Object.entries(KNOWN_LOCATIONS)) {
    const cleanKey = key.replace(/_/g, ' ');
    if (lower.includes(key) || lower.includes(cleanKey) || key.includes(lower) || cleanKey.includes(lower)) return coords;
  }

  // 5. Nominatim geocode fallback (India-scoped)
  const geo = await geocodeWithNominatim(name);
  if (geo) return geo;
  
  // Google Maps fallback removed – relying solely on Nominatim for geocoding.
  // const gGeo = await geocodeWithGoogle(name);
  // if (gGeo) return gGeo;

  // 7. Final fallback: If the location string contains a known hub/city (e.g., "in tirupati"), 
  // return the hub's coordinates with a tiny deterministic offset so different sub-locations 
  // don't stack on the exact same pixel.
  for (const [key, coords] of Object.entries(KNOWN_LOCATIONS)) {
    const cleanKey = key.replace(/_/g, ' ');
    if (lower.includes(key) || lower.includes(cleanKey)) {
       let hash = 0;
       for (let i = 0; i < lower.length; i++) {
         hash = lower.charCodeAt(i) + ((hash << 5) - hash);
       }
       const offsetLat = (hash % 100) * 0.00003;
       const offsetLng = ((hash >> 2) % 100) * 0.00003;
       return [coords[0] + offsetLat, coords[1] + offsetLng];
    }
  }

  return null;
};

/**
 * Try to detect a navigation intent and resolve it to a draw_route command.
 * Returns { isRoute: true, from, to, fromCoords, toCoords } or { isRoute: false }
 */
export const detectAndResolveRoute = async (userText, currentCoords = null) => {
  const parsed = parseFromTo(userText);
  if (!parsed) return { isRoute: false };

  const [fromCoords, toCoords] = await Promise.all([
    parsed.from === 'current' ? (currentCoords || resolveLocation('current')) : resolveLocation(parsed.from),
    resolveLocation(parsed.to),
  ]);

  if (!fromCoords || !toCoords) return { isRoute: false };

  // Compute midpoint for map centering
  const midLat = (fromCoords[0] + toCoords[0]) / 2;
  const midLng = (fromCoords[1] + toCoords[1]) / 2;

  // Rough distance-based zoom
  const dist = Math.sqrt(
    Math.pow(fromCoords[0] - toCoords[0], 2) +
    Math.pow(fromCoords[1] - toCoords[1], 2)
  );
  const zoom = dist < 0.5 ? 14 : dist < 2 ? 12 : dist < 5 ? 10 : dist < 10 ? 8 : 6;

  return {
    isRoute: true,
    from: parsed.from,
    to: parsed.to,
    fromCoords,
    toCoords,
    center: [midLat, midLng],
    zoom,
    map_commands: [
      {
        action: 'draw_route',
        points: [fromCoords, toCoords],
        label: `${parsed.from} → ${parsed.to}`,
        zoom,
        center: [midLat, midLng],
      },
      {
        action: 'set_view',
        center: [midLat, midLng],
        zoom,
      }
    ],
    explanation: `Optimizing route from ${parsed.from} to ${parsed.to} on the sacred grid.`
  };
};

/**
 * Detect a "Open X Hub" intent and resolve it to a fly_to command.
 */
export const detectAndResolveHubFocus = async (userText) => {
  const hubName = parseHubFocus(userText);
  if (!hubName) return { isFocus: false };

  const coords = await resolveLocation(hubName);
  if (!coords) return { isFocus: false };

  return {
    isFocus: true,
    hubName,
    coords,
    zoom: 14,
    map_commands: [
      {
        action: 'fly_to',
        center: coords,
        zoom: 14,
        label: `${hubName.toUpperCase()} HUB`
      }
    ],
    explanation: `Accessing the ${hubName} intelligence grid. Mission sector active.`
  };
};
