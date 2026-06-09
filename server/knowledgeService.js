
const fs = require('fs');
const path = require('path');
const db = require('./db');

const KNOWLEDGE_PATH = path.join(__dirname, 'data', 'templeKnowledge.json');

const loadKnowledge = () => {
    try {
        const data = fs.readFileSync(KNOWLEDGE_PATH, 'utf8');
        return JSON.parse(data);
    } catch (e) {
        console.error('[KNOWLEDGE SERVICE] Failed to load knowledge:', e);
        return { templeKnowledge: [], poojaRecommendations: [], festivalCalendar: [] };
    }
};

// Existing function unchanged
const getTempleInfo = (query) => {
    const { templeKnowledge } = loadKnowledge();
    if (!query || typeof query !== 'string') return null;
    const normalize = (s) => (s || '').toString().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '').replace(/\s+/g, ' ').trim();
    const qNorm = normalize(query);
    const qTokens = qNorm.split(' ').filter(t => t && t.length > 1);

    // 1) Exact name or id match (or exact phrase contained)
    for (const t of templeKnowledge) {
      const nameNorm = normalize(t.name || t.title || '');
      const idNorm = (t.id || '').toString().toLowerCase().replace(/_/g, ' ');
      if (!nameNorm && !idNorm) continue;
      if (nameNorm === qNorm || idNorm === qNorm) return t;
      if (nameNorm.includes(qNorm) || qNorm.includes(nameNorm)) return t;
    }

    // 1b) If query has multiple meaningful tokens, prefer a temple whose name contains all those tokens.
    if (qTokens.length > 1) {
      for (const t of templeKnowledge) {
        const nameNorm = normalize(t.name || t.title || '');
        if (!nameNorm) continue;
        const nameTokens = nameNorm.split(' ').filter(x => x && x.length > 1);
        const allPresent = qTokens.every(qt => nameTokens.includes(qt));
        if (allPresent) return t;
      }
    }

    // 2) Token overlap scoring with simple stoplist to avoid matching single common words
    const stopwords = new Set(['the','temple','mandir','swamy','temple','srivari','temples','of','and','in','at']);
    let best = null;
    let bestScore = 0;
    for (const t of templeKnowledge) {
      const nameNorm = normalize(t.name || t.title || '');
      if (!nameNorm) continue;
      const nameTokens = nameNorm.split(' ').filter(x => x && x.length > 1 && !stopwords.has(x));
      let score = 0;
      for (const qt of qTokens) {
        if (stopwords.has(qt)) continue;
        if (nameTokens.includes(qt)) score++;
      }
      // also reward longer continuous phrase matches
      if (nameNorm.includes(qNorm)) score += 2;
      if (score > bestScore) { bestScore = score; best = t; }
    }

    // Accept only if score strong enough: at least 2 tokens match or majority of query tokens
    if (best && (bestScore >= 2 || (qTokens.length > 0 && bestScore / qTokens.length >= 0.6))) return best;

    // 3) Fallback: try semantic vector lookup if available
    try {
      const vectorStore = require('./vectorStore');
      if (vectorStore && typeof vectorStore.semanticSearch === 'function') {
        // synchronous callers expect a result — do a best-effort sync via Promise
        const sem = vectorStore.semanticSearch(qNorm, 1);
        if (sem && typeof sem.then === 'function') {
          // can't await here synchronously; skip semantic fallback in sync mode
        } else if (Array.isArray(sem) && sem.length > 0) {
          const hitId = sem[0].id || sem[0].documentId || sem[0].ref;
          if (hitId) return templeKnowledge.find(x => x.id === hitId) || null;
        }
      }
    } catch (e) {
      // ignore semantic fallback errors
    }

    return null;
};

// Build localized chatbot and Siri-style responses for a temple.
// langs: array like ['en','hi','te'] — falls back to English or available fields.
// (removed earlier duplicate - using the later more complete implementation)

const getPoojaRecommendation = (intent) => {
    const { poojaRecommendations } = loadKnowledge();
    const lowIntent = intent.toLowerCase();
    
    return poojaRecommendations.find(p => 
        lowIntent.includes(p.intent.toLowerCase()) || 
        p.intent.toLowerCase().includes(lowIntent)
    );
};

// Build localized chatbot and Siri-style responses for a temple.
// langs: array like ['en','hi','te'] — falls back to English or available fields.
const getTempleResponses = (query, langs = ['en']) => {
  const temple = getTempleInfo(query);
  if (!temple) return null;

  // Helper to pick a field for a language with fallbacks and common field names
  const pick = (fieldBase, lang) => {
    const candidates = [];
    if (lang) candidates.push(`${fieldBase}_${lang}`);
    // common variants used in imported data
    candidates.push(`temple_${fieldBase}_${lang || 'en'}`);
    candidates.push(`${fieldBase}_en`, `temple_${fieldBase}_en`);
    candidates.push(fieldBase, `temple_${fieldBase}`);
    for (const k of candidates) {
      if (!k) continue;
      if (Object.prototype.hasOwnProperty.call(temple, k) && temple[k]) return temple[k];
    }
    return null;
  };

  const name_en = temple.name || temple.title || temple.id;
  const coords = (temple.coordinates || temple.coords || temple.location) || (temple.lat && temple.lng ? [temple.lat, temple.lng] : null);
  const coordText = coords && Array.isArray(coords) && coords.length >= 2 ? `(${coords[0]}, ${coords[1]})` : '';

  // location sources
  const pickLocation = (lang) => {
    return pick('locale', lang) || pick('location', lang) || temple.address || temple.temple_locale || temple.city || temple.town || temple.village || [temple.temple_district, temple.temple_state].filter(Boolean).join(', ') || '';
  };

  const results = {};
  langs.forEach(lang => {
    const loc = pickLocation(lang) || '';
    const history = pick('history', lang) || pick('summary', lang) || pick('description', lang) || pick('imp_festivals', lang) || '';

    // Chatbot: conversational paragraph — location first, then coords, then history
    let chatParts = [];
    if (loc) chatParts.push(`${loc}`);
    if (!loc && coordText) chatParts.push(`Coordinates: ${coordText}`);
    if (coordText && loc) chatParts.push(`Coordinates: ${coordText}`);
    if (history) chatParts.push(history);
    const chat = chatParts.join(' ').trim();

    // Siri-style: concise, speech-friendly — location first sentence then one-line history
    let siriParts = [];
    if (loc) siriParts.push(`${name_en} is located in ${loc}.`);
    else if (coordText) siriParts.push(`${name_en} coordinates are ${coordText}.`);
    if (history) siriParts.push(history.split('\n')[0]);
    const siri = siriParts.join(' ').trim();

    results[lang] = { chatbot: chat, siri: siri };
  });

  return { templeId: temple.id || null, name: name_en, coords, responses: results };
};

// Compare two temple queries and determine if they refer to the same temple.
// Returns: { same: boolean, reason: string, templeA: object|null, templeB: object|null }
const compareTemples = (queryA, queryB) => {
  if (!queryA || !queryB) return { same: false, reason: 'missing_query', templeA: null, templeB: null };
  const a = getTempleInfo(queryA);
  const b = getTempleInfo(queryB);
  if (!a && !b) return { same: false, reason: 'both_not_found', templeA: null, templeB: null };
  if (!a) return { same: false, reason: 'a_not_found', templeA: null, templeB: b };
  if (!b) return { same: false, reason: 'b_not_found', templeA: a, templeB: null };

  // If both IDs are present and equal -> same
  if (a.id && b.id && a.id === b.id) return { same: true, reason: 'same_id', templeA: a, templeB: b };

  // Normalize names and check equality
  const normalize = (s) => (s || '').toString().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '').replace(/\s+/g, ' ').trim();
  const aName = normalize(a.name || a.title || a.id || '');
  const bName = normalize(b.name || b.title || b.id || '');
  if (aName && bName && aName === bName) return { same: true, reason: 'same_name', templeA: a, templeB: b };

  // Compare coordinates: if both have numeric coords and are very close -> same
  const getCoords = (t) => {
    if (!t) return null;
    if (Array.isArray(t.coordinates) && t.coordinates.length >= 2) return [Number(t.coordinates[0]), Number(t.coordinates[1])];
    if (Array.isArray(t.coords) && t.coords.length >= 2) return [Number(t.coords[0]), Number(t.coords[1])];
    if (t.lat !== undefined && t.lng !== undefined) return [Number(t.lat), Number(t.lng)];
    return null;
  };
  const ca = getCoords(a);
  const cb = getCoords(b);
  if (ca && cb) {
    const latDiff = Math.abs(ca[0] - cb[0]);
    const lngDiff = Math.abs(ca[1] - cb[1]);
    // within ~0.02 degrees (~2km) consider same
    if (latDiff <= 0.02 && lngDiff <= 0.02) return { same: true, reason: 'coords_close', templeA: a, templeB: b };
  }

  // Token overlap: if a majority of tokens in queryA are present in temple B name and vice versa, consider same
  const qNormA = normalize(queryA).split(' ').filter(x=>x && x.length>1);
  const qNormB = normalize(queryB).split(' ').filter(x=>x && x.length>1);
  const tokensIn = (tokens, name) => tokens.filter(t => name.includes(t)).length;
  const aInB = tokensIn(qNormA, bName);
  const bInA = tokensIn(qNormB, aName);
  if ((qNormA.length > 0 && aInB / qNormA.length >= 0.6) && (qNormB.length > 0 && bInA / qNormB.length >= 0.6)) {
    return { same: true, reason: 'mutual_token_overlap', templeA: a, templeB: b };
  }

  return { same: false, reason: 'different', templeA: a, templeB: b };
};

const getUpcomingFestivals = () => {
    const { festivalCalendar } = loadKnowledge();
    const today = new Date().toISOString().split('T')[0];
    return festivalCalendar.filter(f => f.date >= today);
};

  // Search temples by partial match (case‑insensitive)
  const searchTemples = (query) => {
    const { templeKnowledge } = loadKnowledge();
    const low = query.toLowerCase();
    return templeKnowledge.filter(t => {
      return t.name.toLowerCase().includes(low) || t.id.toLowerCase().includes(low);
    });
  };

  // Semantic search using vector store
  const vectorStore = require('./vectorStore');
  const getSemanticSearch = async (query, topK = 5) => {
    if (!query || typeof query !== 'string') return [];
    try {
      const results = await vectorStore.semanticSearch(query, topK);
      return results;
    } catch (e) {
      console.error('[Knowledge Service] semantic search error:', e);
      return [];
    }
  };

  // Add new temple to local knowledge database dynamically
  const addTempleKnowledge = (newTemple) => {
    try {
      if (!newTemple || !newTemple.id || !newTemple.name) return false;
      
      const raw = fs.readFileSync(KNOWLEDGE_PATH, 'utf8');
      const data = JSON.parse(raw);
      
      // Ensure templeKnowledge array exists
      if (!data.templeKnowledge) data.templeKnowledge = [];
      
      // Check if it already exists to prevent duplicates
      const exists = data.templeKnowledge.find(t => t.id === newTemple.id || t.name.toLowerCase() === newTemple.name.toLowerCase());
      if (exists) return false; // Already exists
      
      // Add the new temple
      data.templeKnowledge.push(newTemple);
      
      // Save back to file
      fs.writeFileSync(KNOWLEDGE_PATH, JSON.stringify(data, null, 2), 'utf8');
      console.log(`[KNOWLEDGE SERVICE] Added new temple knowledge: ${newTemple.name}`);
      
      // Also save to PostgreSQL database 'temples' table
      (async () => {
         try {
            console.log(`[KNOWLEDGE SERVICE] DB insert IIFE started for: ${newTemple.name}`);
            const coords = newTemple.coordinates || [0, 0];
            const locStr = newTemple.location || newTemple.location_en || '';
            const parts = locStr.split(',').map(s => s.trim());
            const city = parts[0] || '';
            const district = parts[1] || '';
            const state = parts[2] || '';
            
            console.log(`[KNOWLEDGE SERVICE] Querying db to check if temple exists: ${newTemple.name}`);
            const check = await db.query('SELECT temple_id FROM temples WHERE LOWER(name) = LOWER($1)', [newTemple.name]);
            console.log(`[KNOWLEDGE SERVICE] Check results count: ${check.rows.length}`);
            if (check.rows.length === 0) {
               console.log(`[KNOWLEDGE SERVICE] Inserting temple into DB...`);
               await db.query(`
                  INSERT INTO temples (name, description, city, district, state, latitude, longitude)
                  VALUES ($1, $2, $3, $4, $5, $6, $7)
               `, [newTemple.name, newTemple.history, city, district, state, coords[0], coords[1]]);
               console.log(`[KNOWLEDGE SERVICE] Saved new temple to PostgreSQL: ${newTemple.name}`);
            } else {
               console.log(`[KNOWLEDGE SERVICE] Temple already exists in DB.`);
            }
         } catch (dbErr) {
            console.error('[KNOWLEDGE SERVICE] Failed to save temple to PostgreSQL:', dbErr.message);
         }
      })();

      // Attempt to update vector store immediately
      try {
        const vectorStore = require('./vectorStore');
        if (vectorStore && typeof vectorStore.addDocuments === 'function') {
           const doc = {
              id: newTemple.id,
              text: `${newTemple.name}. ${newTemple.history || ''}. ${newTemple.darshan_details ? newTemple.darshan_details.timings : ''}`,
              metadata: newTemple
           };
           vectorStore.addDocuments([doc]).catch(e => console.warn('[KNOWLEDGE SERVICE] Failed to add to vectorStore sync', e.message));
        }
      } catch (ve) { /* ignore */ }
      
      return true;
    } catch (e) {
      console.error('[KNOWLEDGE SERVICE] Failed to add new temple knowledge:', e);
      return false;
    }
  };

  // Export existing functions and new Suprabhatalu helper
module.exports = {
    getTempleInfo,
    getPoojaRecommendation,
    getUpcomingFestivals,
    loadKnowledge,
    getSemanticSearch,
    searchTemples,
    getTempleResponses,
    compareTemples,
    addTempleKnowledge
  };
