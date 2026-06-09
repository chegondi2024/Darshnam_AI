// AI Temple Discovery Service
// Fetches nearby temples and rituals based on the current sector hub.

export const DISCOVERY_DATA = {
  tirupati: [
    { id: 1, name: 'Sri Venkateswara Swamy Temple', coords: [13.6833, 79.3474], distance: '1.2 km', timing: '6:00 AM - 9:00 PM', rating: 4.9, tags: ['Vishnu', 'Ancient', 'Hilltop'], moods: ['Divine', 'Majestic'], purpose: ['Darshan', 'Gratitude'] },
    { id: 2, name: 'Sri Kalahasteeswara Temple', coords: [13.7498, 79.6984], distance: '36 km', timing: '5:00 AM - 9:30 PM', rating: 4.8, tags: ['Shiva', 'Vayu Linga', 'Rahu-Ketu'], moods: ['Intense', 'Spiritual'], purpose: ['Remedy', 'Protection'] },
    { id: 3, name: 'Kapila Theertham', coords: [13.6444, 79.4223], distance: '3.5 km', timing: '5:30 AM - 8:30 PM', rating: 4.7, tags: ['Shiva', 'Waterfall', 'Sacred Bath'], moods: ['Peaceful', 'Nature'], purpose: ['Purification', 'Solitude'] },
    { id: 4, name: 'ISKCON Tirupati', coords: [13.6497, 79.4190], distance: '4.2 km', timing: '4:30 AM - 8:30 PM', rating: 4.9, tags: ['Krishna', 'Modern', 'Spiritual'], moods: ['Joyful', 'Vibrant'], purpose: ['Chanting', 'Family'] },
  ],
  vijayawada: [
    { id: 5, name: 'Kanaka Durga Temple', coords: [16.5193, 80.6080], distance: '0.5 km', timing: '4:00 AM - 10:00 PM', rating: 4.9, tags: ['Shakti', 'Hilltop', 'Krishna River'], moods: ['Empowering', 'Vibrant'], purpose: ['Darshan', 'Success'] },
    { id: 6, name: 'Undavalli Caves', coords: [16.4958, 80.5794], distance: '6 km', timing: '9:00 AM - 6:00 PM', rating: 4.6, tags: ['Heritage', 'Rock-cut', 'Ancient'], moods: ['Contemplative', 'Silent'], purpose: ['History', 'Study'] },
    { id: 7, name: 'Mangalagiri Panakala Narasimha', coords: [16.43705, 80.57017], distance: '12 km', timing: '7:00 AM - 3:00 PM', rating: 4.8, tags: ['Vishnu', 'Hilltop', 'Panakam'], moods: ['Mystical', 'Ancient'], purpose: ['Offering', 'Miracles'] },
  ],
  srisailam: [
    { id: 8, name: 'Sri Mallikarjuna Swamy Temple', coords: [16.0733, 78.8683], distance: '0.1 km', timing: '4:30 AM - 10:00 PM', rating: 4.9, tags: ['Shiva', 'Jyotirlinga', 'Ancient'], moods: ['Divine', 'Intense'], purpose: ['Darshan', 'Purification'] },
    { id: 9, name: 'Sakshi Ganapathi Temple', coords: [16.0827, 78.8624], distance: '3 km', timing: '6:00 AM - 8:00 PM', rating: 4.7, tags: ['Ganesha', 'First Stop', 'Sacred'], moods: ['Peaceful', 'Joyful'], purpose: ['Darshan', 'Solitude'] },
    { id: 10, name: 'Hatakeswaram', coords: [16.0772, 78.8654], distance: '4 km', timing: '6:00 AM - 7:30 PM', rating: 4.6, tags: ['Shiva', 'Scenic', 'Peaceful'], moods: ['Peaceful', 'Nature'], purpose: ['Purification', 'Solitude'] }
  ],
  simhachalam: [
    { id: 11, name: 'Sri Varaha Lakshmi Narasimha Temple', coords: [17.7664, 83.2505], distance: '0.2 km', timing: '5:00 AM - 9:00 PM', rating: 4.8, tags: ['Narasimha', 'Hilltop', 'Sandalwood'], moods: ['Divine', 'Intense'], purpose: ['Darshan', 'Remedy'] },
    { id: 12, name: 'Madhavadhara Temple', coords: [17.7492, 83.2721], distance: '5 km', timing: '6:00 AM - 7:00 PM', rating: 4.5, tags: ['Vishnu', 'Natural Spring', 'Peaceful'], moods: ['Peaceful', 'Nature'], purpose: ['Solitude', 'Purification'] }
  ],
  annavaram: [
    { id: 13, name: 'Sri Veera Venkata Satyanarayana Swamy Temple', coords: [17.2797, 82.4042], distance: '0.1 km', timing: '5:00 AM - 9:00 PM', rating: 4.9, tags: ['Satyanarayana', 'Vratam', 'Ratnagiri'], moods: ['Divine', 'Joyful'], purpose: ['Darshan', 'Family'] },
    { id: 14, name: 'Thalupulamma Thalli Temple', coords: [17.2915, 82.4350], distance: '8 km', timing: '6:00 AM - 6:00 PM', rating: 4.7, tags: ['Shakti', 'Forest Hill', 'Scenic'], moods: ['Mystical', 'Nature'], purpose: ['Protection', 'Gratitude'] }
  ],
  sabarimala: [
    { id: 15, name: 'Sree Ayyappa Temple', coords: [9.4326, 77.0910], distance: '0.1 km', timing: '4:00 AM - 11:00 PM', rating: 5.0, tags: ['Ayyappa', '18 Steps', 'Forest Sanctuary'], moods: ['Divine', 'Intense'], purpose: ['Darshan', 'Purification'] },
    { id: 16, name: 'Malikappuram Devi Temple', coords: [9.4342, 77.0915], distance: '0.2 km', timing: '4:30 AM - 10:30 PM', rating: 4.8, tags: ['Devi', 'Sacred Turmeric', 'Hilltop'], moods: ['Empowering', 'Mystical'], purpose: ['Darshan', 'Protection'] }
  ],
  madurai_meenakshi: [
    { id: 17, name: 'Meenakshi Amman Temple', coords: [9.9195, 78.1193], distance: '0.1 km', timing: '5:00 AM - 10:00 PM', rating: 4.9, tags: ['Shakti', 'Dravidian', 'Ancient City'], moods: ['Empowering', 'Majestic'], purpose: ['Darshan', 'Success'] },
    { id: 18, name: 'Koodal Azhagar Temple', coords: [9.9161, 78.1130], distance: '1.5 km', timing: '6:00 AM - 9:00 PM', rating: 4.7, tags: ['Vishnu', 'Sculpted', 'Ancient'], moods: ['Peaceful', 'Contemplative'], purpose: ['Darshan', 'Solitude'] }
  ],
  varanasi_kashi: [
    { id: 19, name: 'Kashi Vishwanath Temple', coords: [25.3109, 83.0107], distance: '0.1 km', timing: '2:30 AM - 11:00 PM', rating: 4.9, tags: ['Shiva', 'Jyotirlinga', 'Ganga Corridor'], moods: ['Divine', 'Intense'], purpose: ['Darshan', 'Purification'] },
    { id: 20, name: 'Kaal Bhairav Temple', coords: [25.3195, 83.0131], distance: '1.5 km', timing: '5:00 AM - 10:00 PM', rating: 4.8, tags: ['Bhairav', 'Guardian', 'Mystical'], moods: ['Intense', 'Mystical'], purpose: ['Protection', 'Remedy'] },
    { id: 21, name: 'Sankat Mochan Hanuman Temple', coords: [25.2818, 82.9998], distance: '4.5 km', timing: '5:00 AM - 11:00 PM', rating: 4.9, tags: ['Hanuman', 'Peaceful', 'Ancient'], moods: ['Joyful', 'Peaceful'], purpose: ['Remedy', 'Family'] }
  ],
  puri_jagannath: [
    { id: 22, name: 'Jagannath Temple', coords: [19.8049, 85.8179], distance: '0.1 km', timing: '5:00 AM - 11:30 PM', rating: 4.9, tags: ['Vishnu', 'Char Dham', 'Mega Kitchen'], moods: ['Divine', 'Majestic'], purpose: ['Darshan', 'Gratitude'] },
    { id: 23, name: 'Gundicha Temple', coords: [19.8240, 85.8380], distance: '3 km', timing: '6:00 AM - 9:00 PM', rating: 4.7, tags: ['Vishnu', 'Garden Temple', 'Rath Yatra'], moods: ['Peaceful', 'Contemplative'], purpose: ['Darshan', 'Solitude'] }
  ],
  kedarnath: [
    { id: 24, name: 'Kedarnath Temple', coords: [30.7352, 79.0669], distance: '0.1 km', timing: '4:00 AM - 9:00 PM', rating: 5.0, tags: ['Shiva', 'Jyotirlinga', 'Himalayan peak'], moods: ['Divine', 'Intense'], purpose: ['Darshan', 'Purification'] },
    { id: 25, name: 'Bhairavnath Temple', coords: [30.7328, 79.0695], distance: '1 km', timing: '5:00 AM - 7:00 PM', rating: 4.8, tags: ['Bhairav', 'Guardian', 'Steep Climb'], moods: ['Intense', 'Nature'], purpose: ['Protection', 'Solitude'] }
  ],
  badrinath: [
    { id: 26, name: 'Badrinath Temple', coords: [30.7433, 79.4938], distance: '0.1 km', timing: '4:30 AM - 9:00 PM', rating: 4.9, tags: ['Vishnu', 'Char Dham', 'Hot Springs'], moods: ['Divine', 'Majestic'], purpose: ['Darshan', 'Gratitude'] }
  ],
  somnath: [
    { id: 27, name: 'Somnath Jyotirlinga', coords: [20.8880, 70.4010], distance: '0.1 km', timing: '6:00 AM - 9:30 PM', rating: 4.9, tags: ['Shiva', 'Jyotirlinga', 'Oceanfront'], moods: ['Divine', 'Majestic'], purpose: ['Darshan', 'Purification'] },
    { id: 28, name: 'Bhalka Tirth', coords: [20.9015, 70.3860], distance: '4 km', timing: '6:00 AM - 8:00 PM', rating: 4.7, tags: ['Krishna', 'Sacred Spot', 'Peaceful'], moods: ['Peaceful', 'Contemplative'], purpose: ['Darshan', 'Solitude'] }
  ]
};

export const SECTOR_META = {
  tirupati: { city: 'Tirupati', state: 'Andhra Pradesh' },
  vijayawada: { city: 'Vijayawada', state: 'Andhra Pradesh' },
  srisailam: { city: 'Srisailam', state: 'Andhra Pradesh' },
  simhachalam: { city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  annavaram: { city: 'Annavaram', state: 'Andhra Pradesh' },
  sabarimala: { city: 'Sabarimala', state: 'Kerala' },
  madurai_meenakshi: { city: 'Madurai', state: 'Tamil Nadu' },
  varanasi_kashi: { city: 'Varanasi', state: 'Uttar Pradesh' },
  puri_jagannath: { city: 'Puri', state: 'Odisha' },
  kedarnath: { city: 'Kedarnath', state: 'Uttarakhand' },
  badrinath: { city: 'Badrinath', state: 'Uttarakhand' },
  somnath: { city: 'Somnath', state: 'Gujarat' }
};

const ALL_MOODS = ['Divine', 'Peaceful', 'Intense', 'Joyful', 'Mystical', 'Contemplative'];
const ALL_PURPOSES = ['Darshan', 'Gratitude', 'Remedy', 'Purification', 'Family', 'Solitude'];
const STRICT_FILTERS = true;

const normalize = (value = '') => value.toString().trim().toLowerCase();
const EXACT_MOOD_SET = new Set(ALL_MOODS.map((m) => normalize(m)));
const EXACT_PURPOSE_SET = new Set(ALL_PURPOSES.map((p) => normalize(p)));

// Validate coordinates are in India (roughly between 8°N-35°N latitude, 68°E-97°E longitude)
const isValidIndianCoordinates = (lat, lon) => {
  const lat_num = Number(lat);
  const lon_num = Number(lon);
  
  // Check if valid numbers
  if (Number.isNaN(lat_num) || Number.isNaN(lon_num)) return false;
  
  // Check if within India bounds (with small buffer)
  const indiaNorthBound = 35.5;
  const indiaSouthBound = 8.0;
  const indiaEastBound = 97.5;
  const indiaWestBound = 68.0;
  
  return lat_num >= indiaSouthBound && 
         lat_num <= indiaNorthBound && 
         lon_num >= indiaWestBound && 
         lon_num <= indiaEastBound;
};

const canonicalMood = (value = '') => {
  const v = normalize(value);
  if (!EXACT_MOOD_SET.has(v)) return null;
  return ALL_MOODS.find((m) => normalize(m) === v) || null;
};

const canonicalPurpose = (value = '') => {
  const v = normalize(value);
  if (!EXACT_PURPOSE_SET.has(v)) return null;
  return ALL_PURPOSES.find((p) => normalize(p) === v) || null;
};

const normalizeTempleForStrictFilters = (temple) => {
  // Validate coordinates first
  if (!temple.coords || !Array.isArray(temple.coords) || temple.coords.length !== 2) {
    console.warn('[TEMPLE_DISCOVERY] Temple missing valid coordinates:', temple.name);
    return null;
  }
  
  const [lat, lon] = temple.coords;
  if (!isValidIndianCoordinates(lat, lon)) {
    console.warn('[TEMPLE_DISCOVERY] Temple coordinates outside India bounds:', temple.name, [lat, lon]);
    return null;
  }
  
  const moodValues = (Array.isArray(temple.moods) ? temple.moods : []).map(canonicalMood).filter(Boolean);
  const purposeValues = (Array.isArray(temple.purpose) ? temple.purpose : []).map(canonicalPurpose).filter(Boolean);

  return {
    ...temple,
    moods: [...new Set(moodValues)],
    purpose: [...new Set(purposeValues)]
  };
};

const enrichTemple = (temple, sector) => ({
  ...temple,
  sector,
  city: temple.city || SECTOR_META[sector]?.city || 'India',
  state: temple.state || SECTOR_META[sector]?.state || 'India',
  tags: Array.isArray(temple.tags) ? temple.tags : [],
  moods: Array.isArray(temple.moods) ? temple.moods : ALL_MOODS,
  purpose: Array.isArray(temple.purpose) ? temple.purpose : ALL_PURPOSES
});

const flattenTemples = () =>
  Object.entries(DISCOVERY_DATA).flatMap(([sector, temples]) =>
    temples.map((temple) => enrichTemple(temple, sector))
  );

const matchesSearch = (temple, query) => {
  if (!query) return true;
  const q = normalize(query);
  const haystack = [
    temple.name,
    temple.city,
    temple.state,
    temple.sector,
    ...(temple.tags || [])
  ]
    .filter(Boolean)
    .map(normalize)
    .join(' ');
  return haystack.includes(q);
};

const inferMoodsFromText = (text) => {
  const t = normalize(text);
  const moods = [];

  if (/(jyotirlinga|bhairav|narasimha|kali|shakti|rahu|ketu)/.test(t)) moods.push('Intense');
  if (/(ganga|river|theertham|spring|water|forest|hill|himalaya|ocean)/.test(t)) moods.push('Peaceful');
  if (/(cave|ancient|mystic|mystical|tantra|guardian)/.test(t)) moods.push('Mystical');
  if (/(krishna|hanuman|family|amman|devi)/.test(t)) moods.push('Joyful');
  if (/(ashram|meditation|silence|contemplative)/.test(t)) moods.push('Contemplative');

  return [...new Set(moods)];
};

const inferPurposeFromText = (text) => {
  const t = normalize(text);
  const purposes = [];

  if (/(remedy|rahu|ketu|navagraha|bhairav|dosha)/.test(t)) purposes.push('Remedy');
  if (/(river|theertham|snan|bath|purify|purification)/.test(t)) purposes.push('Purification');
  if (/(amman|devi|family|child|blessing)/.test(t)) purposes.push('Family');
  if (/(peace|solitude|forest|himalaya|ashram)/.test(t)) purposes.push('Solitude');
  if (/(thanks|gratitude|satyanarayana|thanksgiving)/.test(t)) purposes.push('Gratitude');

  return [...new Set(purposes)];
};

const fetchAllIndiaTempleCandidates = async (query) => {
  if (!query || query.trim().length < 3) return [];

  try {
    const q = encodeURIComponent(`${query} temple`);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&countrycodes=in&limit=20&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json'
      }
    });

    if (!res.ok) return [];
    const data = await res.json();

    return (Array.isArray(data) ? data : [])
      .filter((item) => {
        // Validate coordinates are in India
        if (!isValidIndianCoordinates(item.lat, item.lon)) return false;
        
        const type = normalize(item.type);
        const klass = normalize(item.class);
        const displayName = normalize(item.display_name || '');
        
        // Must be a temple or place of worship
        const isTemple = type.includes('temple') || klass === 'amenity' || klass === 'place_of_worship';
        
        // Display name should contain temple-related keywords
        const hasTempleKeyword = /temple|shrine|mahal|ghat|mandir|temple|kovil|devasthanam/i.test(item.display_name || '');
        
        return isTemple && hasTempleKeyword;
      })
      .map((item) => {
        const address = item.address || {};
        const city =
          address.city ||
          address.town ||
          address.village ||
          address.municipality ||
          address.county ||
          'India';
        const state = address.state || 'India';
        const postalCode = address.postcode || '';
        const rawName = (item.display_name || '').split(',')[0]?.trim();
        const baseText = `${rawName || ''} ${item.display_name || ''}`;

        return {
          id: `osm-${item.place_id}`,
          name: rawName || 'Temple',
          coords: [Number(item.lat), Number(item.lon)],
          distance: 'All India',
          timing: 'Check local temple timings',
          rating: 4.5,
          tags: ['OpenStreetMap', 'Temple Search'],
          moods: inferMoodsFromText(baseText),
          purpose: inferPurposeFromText(baseText),
          sector: 'all_india',
          city,
          state,
          postalCode,
          source: 'osm_nominatim'
        };
      });
  } catch (error) {
    console.error('[TEMPLE_DISCOVERY] Error fetching all-India temples:', error);
    return [];
  }
};

export const fetchNearbyTemples = async (sector, filters = {}) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const query = (filters.query || '').trim();
  const allTemples = flattenTemples();
  let data = query ? allTemples : (DISCOVERY_DATA[sector] || DISCOVERY_DATA.tirupati).map((temple) => enrichTemple(temple, sector));
  data = data.map(normalizeTempleForStrictFilters).filter(Boolean); // Filter out null values from validation

  if (query) {
    data = data.filter((temple) => matchesSearch(temple, query));

    const allIndiaMatches = await fetchAllIndiaTempleCandidates(query);
    if (allIndiaMatches.length > 0) {
      const existing = new Set(data.map((temple) => `${normalize(temple.name)}|${normalize(temple.city)}`));
      const uniqueRemote = allIndiaMatches
        .map(normalizeTempleForStrictFilters)
        .filter(Boolean) // Filter out null values
        .filter((temple) => !existing.has(`${normalize(temple.name)}|${normalize(temple.city)}`));
      data = [...data, ...uniqueRemote];
    }
  }
  
  if (filters.mood) {
    data = data.filter((t) => {
      if (!Array.isArray(t.moods)) return false;
      const normalized = t.moods.map(canonicalMood).filter(Boolean);
      if (STRICT_FILTERS && normalized.length === 0) return false;
      return normalized.includes(filters.mood);
    });
  }
  
  if (filters.purpose) {
    data = data.filter((t) => {
      if (!Array.isArray(t.purpose)) return false;
      const normalized = t.purpose.map(canonicalPurpose).filter(Boolean);
      if (STRICT_FILTERS && normalized.length === 0) return false;
      return normalized.includes(filters.purpose);
    });
  }

  if (query) {
    const q = normalize(query);
    data.sort((a, b) => {
      const aName = normalize(a.name);
      const bName = normalize(b.name);
      const aCity = normalize(a.city);
      const bCity = normalize(b.city);

      const score = (name, city) => {
        if (name === q || city === q) return 0;
        if (name.startsWith(q) || city.startsWith(q)) return 1;
        return 2;
      };

      return score(aName, aCity) - score(bName, bCity);
    });
  }
  
  return data;
};
