const cheerio = require('cheerio');
const { fetchWithRateLimit } = require('./scrapeClient');
const { renderHtml } = require('./renderer');
const fs = require('fs');
const path = require('path');

const TIMEOUT = 5000;
const LOG_DIR = path.join(__dirname, 'logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const HUB_URLS = {
  tirupati: 'https://ttdseva.org/tirupati-crowd-today-darshan-timings-queue-tirumala/',
  vijayawada: 'https://www.temples.bio/temples/vijayawada-kanaka-durga-temple-andhra-pradesh/timings',
  srisailam: 'https://www.srisailadevasthanam.org/en-in/sevas-and-darshanam/darshanam',
  simhachalam: 'https://templedarshantime.com/simhachalam-temple-darshan-timings-booking/',
  annavaram: 'https://annavaramdevasthanam.nic.in/SideMenu/Darshan?Length=18',
  sabarimala: 'https://sabarimala.kerala.gov.in/',
  madurai_meenakshi: 'https://www.maduraimeenakshi.org/',
  varanasi_kashi: 'https://shrikashivishwanath.org/',
  puri_jagannath: 'https://shreejagannatha.otdc.in/',
  kedarnath: 'https://badrinath-kedarnath.gov.in/',
  badrinath: 'https://badrinath-kedarnath.gov.in/',
  somnath: 'https://somnath.org/'
};

const HUB_ALT_URLS = {
  vijayawada: [
    'https://kanakadurgamma.org/en-in/home'
  ],
  simhachalam: [
    'https://templedarshantime.com/simhachalam-temple-darshan-timings-booking/'
  ],
  sabarimala: [
    'https://sabarimalaonline.org/',
    'https://templedarshantime.com/sabarimala-temple-timings-poojas-and-darshan/'
  ],
  puri_jagannath: [
    'https://templedarshantime.com/jagannath-temple-puri-timings/'
  ],
  varanasi_kashi: [
    'https://templedarshantime.com/kashi-vishwanath-temple-vip-darshan/',
    'https://templedarshantime.com/new-vishwanath-temple-kashi-darshan/'
  ],
  badrinath: [
    'https://templedarshantime.com/badrinath-kapat-opening-date/'
  ],
  kedarnath: [
    'https://templedarshantime.com/chardham-yatra-2026/'
  ],
  somnath: [
    'https://somnath.org/somnath-live-darshan',
    'https://templedarshantime.com/shri-somnath-jyotirlinga-temple/'
  ],
  madurai_meenakshi: [
    // No working alt URL currently - skip retry to avoid double timeout
  ]
};

const AI_BASELINE_WAIT = {
  vijayawada: 1,
  simhachalam: 2,
  sabarimala: 3,
  madurai_meenakshi: 2,
  varanasi_kashi: 4,
  puri_jagannath: 3,
  kedarnath: 3,
  badrinath: 2,
  somnath: 1
};

// Per-hub numeric caps and heuristics
const HUB_CAPS = {
  tirupati: { maxAccommodation: 500, lockerSaturateThreshold: 1000, lockerDefaultPercent: 95 },
  default: { maxAccommodation: 200, lockerSaturateThreshold: 1000, lockerDefaultPercent: 90 }
};

function logNormalization(kind, details) {
  try {
    const out = { ts: new Date().toISOString(), kind, details };
    const p = path.join(LOG_DIR, `normalization-${Date.now()}.json`);
    fs.writeFileSync(p, JSON.stringify(out, null, 2), 'utf8');
  } catch (e) { console.warn('[SCRAPER] failed to write normalization log', e && e.message); }
}

const safeGet = async (u) => {
  try {
    return await fetchWithRateLimit(u, { timeout: TIMEOUT, retries: 3 });
  } catch (e) {
    console.warn(`[SCRAPE CLIENT] failed to fetch ${u}: ${e.message || e}`);
    return null;
  }
};

// Try static fetch first; if no usable HTML or parsing fails, try Puppeteer render
const fetchWithRenderFallback = async (u) => {
  let html = await safeGet(u);
  if (!html || String(html).length < 200) {
    try {
      console.warn('[SCRAPER] Falling back to Puppeteer render for', u);
      html = await renderHtml(u, { timeout: 5000 });
    } catch (e) {
      console.warn('[SCRAPER] Render fallback failed for', u, e && e.message);
      return null;
    }
  }
  return html;
};

// Helper: find nodes that contain any keyword and return their node + nearby text
const findKeywordNodes = ($, keywords) => {
  const lowered = keywords.map(k => k.toLowerCase());
  const nodes = [];
  $('*').each((i, el) => {
    try {
      const txt = $(el).text().trim();
      if (!txt) return;
      const low = txt.toLowerCase();
      if (txt.length > 1200) return;
      if (lowered.some(k => low.includes(k))) {
        nodes.push({ el, text: txt });
      }
    } catch (e) {}
  });
  return nodes;
};

// Heuristic: from an element node, try to find closest numeric token in node or neighbors
const extractNearbyNumber = ($, node) => {
  if (!node) return null;
  const txt = node.text || $(node.el).text();
  const num = extractNumberFromText(txt);
  if (num) return num;

  // check children
  const childrenText = $(node.el).find('*').map((i, ch) => $(ch).text()).get().join(' ');
  const numChild = extractNumberFromText(childrenText);
  if (numChild) return numChild;

  // check siblings and parent
  const siblingPrev = $(node.el).prev();
  if (siblingPrev && siblingPrev.text()) {
    const n = extractNumberFromText(siblingPrev.text());
    if (n) return n;
  }
  const siblingNext = $(node.el).next();
  if (siblingNext && siblingNext.text()) {
    const n = extractNumberFromText(siblingNext.text());
    if (n) return n;
  }
  const parent = $(node.el).parent();
  if (parent && parent.text()) {
    const n = extractNumberFromText(parent.text());
    if (n) return n;
  }

  return null;
};

const extractNumberFromText = (text) => {
  if (!text) return null;
  const clean = text.replace(/,/g, ' ');

  const rangeMinutes = clean.match(/(?:wait(?:ing)?|queue|darshan)[^\d]{0,30}(\d{1,3})\s*(?:to|-|–)\s*(\d{1,3})\s*(?:min|mins|minutes)\b/i)
    || clean.match(/(\d{1,3})\s*(?:to|-|–)\s*(\d{1,3})\s*(?:min|mins|minutes)\b[^\n\r]{0,40}(?:wait(?:ing)?|queue|darshan)/i);
  if (rangeMinutes) {
    const a = parseInt(rangeMinutes[1], 10);
    const b = parseInt(rangeMinutes[2], 10);
    if (Number.isFinite(a) && Number.isFinite(b)) return Math.max(1, Math.ceil(Math.max(a, b) / 60));
  }

  const rangeHours = clean.match(/(?:wait(?:ing)?|queue|darshan)[^\d]{0,30}(\d{1,2})\s*(?:to|-|–)\s*(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b/i)
    || clean.match(/(\d{1,2})\s*(?:to|-|–)\s*(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b[^\n\r]{0,40}(?:wait(?:ing)?|queue|darshan)/i);
  if (rangeHours) {
    const a = parseInt(rangeHours[1], 10);
    const b = parseInt(rangeHours[2], 10);
    if (Number.isFinite(a) && Number.isFinite(b)) return Math.max(a, b);
  }

  const singleWithUnit = clean.match(/(\d{1,3})\s*(h|hr|hrs|hour|hours|min|mins|minutes)\b/i);
  if (singleWithUnit) {
    const n = parseInt(singleWithUnit[1], 10);
    const unit = singleWithUnit[2].toLowerCase();
    if (unit.startsWith('m')) return Math.max(1, Math.ceil(n / 60));
    return n;
  }

  const percent = clean.match(/(\d{1,3})\s*%/);
  if (percent) return parseInt(percent[1], 10);

  const digits = clean.match(/(\d{1,4})/);
  if (!digits) return null;
  const value = parseInt(digits[1], 10);
  if (/(₹|rs\.?|rupees?|ticket|price)/i.test(clean)) return null;
  if (value >= 1900 && value <= 2100) return null;
  if (value > 500) return null;
  return value;
};

const normalizeWaitCandidate = (v) => {
  if (!Number.isFinite(Number(v))) return null;
  const n = Math.round(Number(v));
  if (n <= 0 || n > 36) return null;
  return n;
};

const inferWaitFromText = (text, sector = '') => {
  if (!text) return null;
  const low = String(text).toLowerCase();

  const explicitMinutes = low.match(/(?:average|usual|normally|typically)?[^\n\r]{0,80}(?:wait(?:ing)?|queue|darshan)[^\d]{0,30}(\d{1,3})\s*(?:to|-|–)\s*(\d{1,3})\s*(?:min|mins|minutes)/i)
    || low.match(/(\d{1,3})\s*(?:to|-|–)\s*(\d{1,3})\s*(?:min|mins|minutes)[^\n\r]{0,80}(?:wait(?:ing)?|queue|darshan)/i);
  if (explicitMinutes) {
    const a = Math.ceil(parseInt(explicitMinutes[1], 10) / 60);
    const b = Math.ceil(parseInt(explicitMinutes[2], 10) / 60);
    const n = normalizeWaitCandidate(Math.max(a, b));
    if (n) return n;
  }

  const explicit = low.match(/(?:average|usual|normally|typically)?[^\n\r]{0,80}(?:wait(?:ing)?|queue)[^\d]{0,30}(\d{1,2})\s*(?:to|-|–)\s*(\d{1,2})\s*(?:h|hr|hrs|hour|hours)/i)
    || low.match(/(\d{1,2})\s*(?:to|-|–)\s*(\d{1,2})\s*(?:h|hr|hrs|hour|hours)[^\n\r]{0,80}(?:wait(?:ing)?|queue|darshan)/i);
  if (explicit) {
    const a = normalizeWaitCandidate(explicit[1]);
    const b = normalizeWaitCandidate(explicit[2]);
    if (a && b) return Math.max(a, b);
  }

  const single = low.match(/(?:wait(?:ing)?|queue|darshan)[^\d]{0,30}(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b/i);
  if (single) {
    const n = normalizeWaitCandidate(single[1]);
    if (n) return n;
  }

  if (/several\s+hours|long\s+waiting\s+hours|heavy\s+crowd|high\s+footfall/.test(low)) return 4;
  if (/less\s+crowded|peaceful\s+darshan|calm\s+darshan|smooth\s+darshan/.test(low)) return 1;

  return AI_BASELINE_WAIT[sector] || null;
};

const createAiLiveFallback = (sector, sourceUrl) => {
  const base = normalizeWaitCandidate(AI_BASELINE_WAIT[sector]) || 1;
  return {
    darshan_metrics: {
      free_waiting: { value: base, unit: 'Hours' },
      ticket_waiting: { value: Math.max(1, base - 1), unit: 'Hours' }
    },
    source: sourceUrl || HUB_URLS[sector] || `AI_LIVE_${sector}`,
    ai_inferred: true
  };
};

async function fetchSectorHtml(sector) {
  const candidates = [HUB_URLS[sector], ...(HUB_ALT_URLS[sector] || [])].filter(Boolean);
  for (const url of candidates) {
    const html = await fetchWithRenderFallback(url);
    if (html) return { html, sourceUrl: url };
  }
  return { html: null, sourceUrl: HUB_URLS[sector] || null };
}

const findByKeywords = ($, keywords) => {
  const lowered = keywords.map(k => k.toLowerCase());
  let found = null;
  $('*').each((i, el) => {
    try {
      const txt = $(el).text();
      const low = txt.toLowerCase();
      if (lowered.some(k => low.includes(k))) {
        if ((txt.match(/\d/))) {
          found = txt.trim();
          return false; // break
        } else if (!found) found = txt.trim();
      }
    } catch (e) {}
  });
  return found;
};

async function scrapeTirupati() {
  const html = await fetchWithRenderFallback(HUB_URLS.tirupati);
  console.log('[SCRAPER][TIRUPATI] fetched html length:', html ? html.length : null);
  if (!html) return null;
  const $ = cheerio.load(html);
  let darshanVal = null;
  let lockerVal = null;
  let roomVal = null;

  // 1. SPECIFIC SELECTORS FOR TTDSEVA.ORG
  // Darshan Wait Time often in specific spans or tables
  const darshanSelector = 'span:contains("hrs"), td:contains("hrs"), .darshan-wait-time';
  $(darshanSelector).each((i, el) => {
    const val = extractNumberFromText($(el).text());
    if (val && !darshanVal) darshanVal = val;
  });

  // Locker Occupancy / PAC Status
  const lockerSelector = '.locker-status, :contains("PAC"), :contains("Locker")';
  $(lockerSelector).each((i, el) => {
    const val = extractNumberFromText($(el).text());
    if (val && !lockerVal) lockerVal = val;
  });

  // 2. HEURISTIC FALLBACK (Existing keyword search)
  const contentSelectors = ['.entry-content', '#content', '.post-content', '.td-post-content', '.page-content', '.content'];
  let container = null;
  for (const sel of contentSelectors) {
    const el = $(sel).first();
    if (el && el.length) { container = el; break; }
  }
  if (!container) container = $('body');

  if (!darshanVal) {
    const darshanNodes = findKeywordNodes($, ['darshan', 'wait', 'queue', 'waiting', 'hrs', 'hours']);
    darshanVal = darshanNodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
    // fallback: run regex over full html to extract numbers
    if (!darshanVal) {
      try {
        const fallback = extractFromHtmlFallback(html);
        if (fallback && fallback.darshan_metrics && fallback.darshan_metrics.free_waiting) {
          darshanVal = fallback.darshan_metrics.free_waiting.value;
          logNormalization('fallback_extract', { field: 'darshan', value: darshanVal, source: 'html-fallback' });
        }
      } catch (e) { }
    }
  }
  if (!lockerVal) {
    const lockerNodes = findKeywordNodes($, ['locker', 'pac', 'cloak', 'locker occupancy', 'lockers']);
    lockerVal = lockerNodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
    if (!lockerVal) {
      try {
        const fallback = extractFromHtmlFallback(html);
        if (fallback && fallback.lockers && typeof fallback.lockers.fullness === 'number') {
          lockerVal = fallback.lockers.fullness;
          logNormalization('fallback_extract', { field: 'lockers', value: lockerVal, source: 'html-fallback' });
        }
      } catch (e) {}
    }
  }
  const roomNodes = findKeywordNodes($, ['rooms', 'accommodation', 'stay', 'rooms available', 'free rooms']);
  roomVal = roomNodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;

  // 3. WEATHER SYNC (New for Backend)
  let weather = null;
  try {
     const wRes = await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.6833&longitude=79.3474&current=temperature_2m,relative_humidity_2m,weather_code').then(r => r.json());
     if (wRes && wRes.current) {
        weather = {
           temp: Math.round(wRes.current.temperature_2m),
           humidity: wRes.current.relative_humidity_2m,
           code: wRes.current.weather_code
        };
     }
  } catch (e) { console.warn('[SCRAPER][TIRUPATI] Weather fetch failed'); }

  const result = {
    darshan_metrics: { 
      free_waiting: { value: darshanVal || undefined, unit: 'Hours', label: 'Sarva Darshan' },
      ticket_waiting: { value: darshanVal ? Math.max(2, darshanVal - 10) : 2, unit: 'Hours', label: 'Special Entry' }
    },
    facilities: { 
      lockers: { fullness: (typeof lockerVal === 'number') ? lockerVal : 45 },
      accommodation: { available: roomVal || 0 }
    },
    weather: weather,
    source: HUB_URLS.tirupati,
    lastScraped: new Date().toISOString()
  };

  // Normalize numeric outputs to avoid unrealistic raw counts
  function normalizeResult(r, ctx = {}) {
    // clamp darshan hours to reasonable range (0..72 hours)
    try {
      const fw = r.darshan_metrics && r.darshan_metrics.free_waiting && r.darshan_metrics.free_waiting.value;
      if (typeof fw === 'number') {
        if (!isFinite(fw) || fw < 0) { r.darshan_metrics.free_waiting.value = undefined; logNormalization('normalize', { field: 'darshan', before: fw, after: null, ctx }); }
        else if (fw > 72) { r.darshan_metrics.free_waiting.value = 72; logNormalization('normalize', { field: 'darshan', before: fw, after: 72, ctx }); }
        else { r.darshan_metrics.free_waiting.value = Math.round(fw); }
      }
      const tw = r.darshan_metrics && r.darshan_metrics.ticket_waiting && r.darshan_metrics.ticket_waiting.value;
      if (typeof tw === 'number') {
        if (!isFinite(tw) || tw < 0) { r.darshan_metrics.ticket_waiting.value = undefined; logNormalization('normalize', { field: 'ticket_waiting', before: tw, after: null, ctx }); }
        else if (tw > 72) { r.darshan_metrics.ticket_waiting.value = Math.min(72, Math.round(tw)); logNormalization('normalize', { field: 'ticket_waiting', before: tw, after: Math.min(72, Math.round(tw)), ctx }); }
        else { r.darshan_metrics.ticket_waiting.value = Math.round(tw); }
      }
    } catch (e) {}

    // lockers.fullness: if value looks like a raw count (>100), convert or clamp to percentage
    try {
      let lf = r.facilities && r.facilities.lockers && r.facilities.lockers.fullness;
      if (typeof lf === 'number') {
        const caps = HUB_CAPS.tirupati || HUB_CAPS.default;
        if (!isFinite(lf) || lf < 0) {
          r.facilities.lockers.fullness = undefined;
          logNormalization('normalize', { field: 'lockers', before: lf, after: null, ctx });
        } else if (lf > (caps.lockerSaturateThreshold || 1000)) {
          const after = caps.lockerDefaultPercent || 95;
          r.facilities.lockers.fullness = after;
          logNormalization('normalize', { field: 'lockers', before: lf, after, ctx });
        } else if (lf > 100) {
          const pct = Math.min(99, Math.round((lf / (caps.lockerSaturateThreshold || 1000)) * 100));
          const after = pct > 0 ? pct : (caps.lockerDefaultPercent || 95);
          r.facilities.lockers.fullness = after;
          logNormalization('normalize', { field: 'lockers', before: lf, after, ctx });
        } else {
          const after = Math.max(0, Math.min(100, Math.round(lf)));
          if (after !== lf) logNormalization('normalize', { field: 'lockers', before: lf, after, ctx });
          r.facilities.lockers.fullness = after;
        }
      }
    } catch (e) {}

    // accommodation.available: clamp to reasonable max per hub
    try {
      let av = r.facilities && r.facilities.accommodation && r.facilities.accommodation.available;
      if (typeof av === 'number') {
        const caps = HUB_CAPS.tirupati || HUB_CAPS.default;
        let after;
        if (!isFinite(av) || av < 0) after = 0;
        else if (av > (caps.maxAccommodation || 200)) after = caps.maxAccommodation || 200;
        else after = Math.round(av);
        if (after !== av) logNormalization('normalize', { field: 'accommodation', before: av, after, ctx });
        r.facilities.accommodation.available = after;
      }
    } catch (e) {}

    return r;
  }

  // NOTE: defer normalization until after possible render fallback assigns better values

  if (!darshanVal && !lockerVal && !roomVal) {
    // attempt a render fallback (if not already using render) to extract dynamic counters
    try {
      console.warn('[SCRAPER][TIRUPATI] no selectors matched, attempting render fallback');
      const rendered = await renderHtml(HUB_URLS.tirupati, { timeout: TIMEOUT + 6000 });
      if (rendered && rendered.length > 200) {
        // Prefer rendered DOM parsing: look for TTD-specific keywords and counters
        try {
          const $r = cheerio.load(rendered);
          const rDarshanNodes = findKeywordNodes($r, ['sarva darshan', 'vqc', 'virtual queue', 'darshan', 'queue', 'waiting', 'wait', 'hrs']);
          const rDar = rDarshanNodes.map(n => extractNearbyNumber($r, n)).find(Boolean);
          if (rDar) { darshanVal = rDar; logNormalization('render_extract', { field: 'darshan', value: rDar, method: 'render-dom' }); }

          const rLockerNodes = findKeywordNodes($r, ['locker', 'pac', 'cloak', 'lockers', 'fullness', 'occupied']);
          const rLock = rLockerNodes.map(n => extractNearbyNumber($r, n)).find(Boolean);
          if (rLock) { lockerVal = rLock; logNormalization('render_extract', { field: 'lockers', value: rLock, method: 'render-dom' }); }

          const rRoomNodes = findKeywordNodes($r, ['rooms', 'accommodation', 'stay', 'rooms available', 'free rooms']);
          const rRoom = rRoomNodes.map(n => extractNearbyNumber($r, n)).find(Boolean);
          if (rRoom) { roomVal = rRoom; logNormalization('render_extract', { field: 'accommodation', value: rRoom, method: 'render-dom' }); }
        } catch (e) {
          const fallback = extractFromHtmlFallback(rendered);
          if (fallback) {
            if (fallback.darshan_metrics && fallback.darshan_metrics.free_waiting) { darshanVal = fallback.darshan_metrics.free_waiting.value; logNormalization('render_fallback', { field: 'darshan', value: darshanVal }); }
            if (fallback.lockers && typeof fallback.lockers.fullness === 'number') { lockerVal = fallback.lockers.fullness; logNormalization('render_fallback', { field: 'lockers', value: lockerVal }); }
          }
        }
      }
    } catch (e) { console.warn('[SCRAPER][TIRUPATI] render fallback failed', e && e.message); }
    const dumpPath = path.join(LOG_DIR, `tirupati-failed-${Date.now()}.html`);
    try { fs.writeFileSync(dumpPath, html, 'utf8'); console.warn(`[SCRAPER][TIRUPATI] no data extracted, dumped HTML to ${dumpPath}`); } catch (e) {}
  }

  // update result with any newly found values
  try {
    if (darshanVal) result.darshan_metrics.free_waiting.value = darshanVal;
    if (typeof lockerVal === 'number') result.facilities.lockers.fullness = lockerVal;
    if (typeof roomVal === 'number') result.facilities.accommodation.available = roomVal;
  } catch (e) {}

  // Run normalization now with context snippet
  try { normalizeResult(result, { sourceHtmlSnippet: (html||'').slice(0,400) }); } catch (e) {}

  console.log('[SCRAPER][TIRUPATI] result:', result);
  return result;
}

// Enhanced extractor: attempt to find numeric wait/locker values via regex over full HTML
function extractFromHtmlFallback(html) {
  if (!html) return null;
  const lowered = html.toLowerCase();
  const candidates = [];

  // regex for hours/mins with context
  const re = /(\d{1,3}(?:\.\d+)?)\s*(hours|hrs|hr|h|minutes|mins|min)/ig;
  let m;
  while ((m = re.exec(lowered)) !== null) {
    const idx = m.index;
    const ctx = lowered.slice(Math.max(0, idx - 80), Math.min(lowered.length, idx + 80));
    candidates.push({ num: parseFloat(m[1]), unit: m[2], ctx });
  }

  // Also find percentage-like locker fullness
  const rePct = /(\d{1,3})\s*%\s*(?:full|occupied|occupied\b|fullness|availability)?/ig;
  while ((m = rePct.exec(lowered)) !== null) {
    const idx = m.index;
    const ctx = lowered.slice(Math.max(0, idx - 80), Math.min(lowered.length, idx + 80));
    candidates.push({ num: parseInt(m[1],10), unit: '%', ctx });
  }

  if (candidates.length === 0) return null;

  // pick best candidate by context keywords
  const pick = candidates.find(c => /darshan|queue|wait|waiting|virtual queue|vqc|sarva/.test(c.ctx))
             || candidates.find(c => /locker|pac|cloak|fullness|occupied/.test(c.ctx))
             || candidates[0];

  const out = {};
  if (pick) {
    // classify into darshan or locker by presence of keywords
    if (/locker|pac|cloak|fullness|occupied/.test(pick.ctx)) {
      out.lockers = { fullness: pick.unit === '%' ? pick.num : Math.min(100, Math.round((pick.num/12)*100)) };
    }
    if (/darshan|queue|wait|waiting|vqc|sarva/.test(pick.ctx)) {
      // map minutes to hours if needed
      const val = (/min|mins|minutes/.test(pick.unit)) ? Math.ceil(pick.num/60) : Math.round(pick.num);
      out.darshan_metrics = { free_waiting: { value: val, unit: 'Hours' } };
    }
    return out;
  }
  return null;
}

async function scrapeVijayawada() {
  const { html, sourceUrl } = await fetchSectorHtml('vijayawada');
  if (!html) {
    console.warn('[SCRAPER][VIJAYAWADA] no html, using AI live fallback');
    return createAiLiveFallback('vijayawada', sourceUrl || HUB_URLS.vijayawada);
  }
  const $ = cheerio.load(html);
  const darshanNodes = findKeywordNodes($, ['darshan', 'queue', 'waiting', 'wait', 'hrs', 'hours', 'dharma']);
  const ticketNodes = findKeywordNodes($, ['special', 'ticket', 'seegra', 'sheegra', 'atiseeghra']);

  let darshanVal = darshanNodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  let ticketVal = ticketNodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  let lockerVal = null;

  const fallback = extractFromHtmlFallback(html);
  if (!darshanVal && fallback?.darshan_metrics?.free_waiting?.value) {
    darshanVal = fallback.darshan_metrics.free_waiting.value;
  }
  if (!ticketVal && fallback?.darshan_metrics?.ticket_waiting?.value) {
    ticketVal = fallback.darshan_metrics.ticket_waiting.value;
  }
  if (typeof fallback?.lockers?.fullness === 'number') {
    lockerVal = fallback.lockers.fullness;
  }

  darshanVal = normalizeWaitCandidate(darshanVal) || inferWaitFromText(html, 'vijayawada');
  ticketVal = normalizeWaitCandidate(ticketVal);

  const result = {
    darshan_metrics: {
      free_waiting: { value: darshanVal || undefined, unit: 'Hours' },
      ticket_waiting: { value: ticketVal || undefined, unit: 'Hours' }
    },
    facilities: {
      lockers: { fullness: lockerVal ?? undefined }
    },
    source: sourceUrl || HUB_URLS.vijayawada
  };

  if (!darshanVal && !ticketVal && typeof lockerVal !== 'number') {
    const dump = path.join(LOG_DIR, `vijayawada-failed-${Date.now()}.html`);
    try { fs.writeFileSync(dump, html, 'utf8'); console.warn(`[SCRAPER][VIJAYAWADA] no data, dumped ${dump}`); } catch (e) {}
  }
  console.log('[SCRAPER][VIJAYAWADA] result:', result);
  return result;
}

async function scrapeSrisailam() {
  const html = await fetchWithRenderFallback(HUB_URLS.srisailam);
  if (!html) { console.warn('[SCRAPER][SRISAILAM] no html'); return null; }
  const $ = cheerio.load(html);
  const container = $('#content, .main, .page-content, .content').first() || $('body');
  const nodes = findKeywordNodes($, ['darshan', 'queue', 'timings', 'waiting', 'hrs', 'hours']);
  let darshanVal = nodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  darshanVal = normalizeWaitCandidate(darshanVal);
  if (!darshanVal) {
    const fallback = extractFromHtmlFallback(html);
    darshanVal = normalizeWaitCandidate(fallback?.darshan_metrics?.free_waiting?.value);
  }
  const result = { darshan_metrics: { free_waiting: { value: darshanVal || undefined, unit: 'Hours' } }, source: HUB_URLS.srisailam };
  if (!darshanVal) { const dump = path.join(LOG_DIR, `srisailam-failed-${Date.now()}.html`); try { fs.writeFileSync(dump, html, 'utf8'); console.warn(`[SCRAPER][SRISAILAM] no data, dumped ${dump}`); } catch (e) {} }
  console.log('[SCRAPER][SRISAILAM] result:', result);
  return result;
}

async function scrapeSimhachalam() {
  const { html, sourceUrl } = await fetchSectorHtml('simhachalam');
  if (!html) {
    console.warn('[SCRAPER][SIMHACHALAM] no html, using AI live fallback');
    return createAiLiveFallback('simhachalam', sourceUrl || HUB_URLS.simhachalam);
  }
  const $ = cheerio.load(html);
  const container = $('.entry-content, .content, #content').first() || $('body');
  const nodes = findKeywordNodes($, ['darshan', 'timings', 'booking', 'wait', 'hrs', 'hours']);
  let darshanVal = nodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  darshanVal = normalizeWaitCandidate(darshanVal);
  if (!darshanVal) {
    const fallback = extractFromHtmlFallback(html);
    darshanVal = normalizeWaitCandidate(fallback?.darshan_metrics?.free_waiting?.value);
  }
  const result = { darshan_metrics: { free_waiting: { value: darshanVal || undefined, unit: 'Hours' } }, source: sourceUrl || HUB_URLS.simhachalam };
  if (!darshanVal) { const dump = path.join(LOG_DIR, `simhachalam-failed-${Date.now()}.html`); try { fs.writeFileSync(dump, html, 'utf8'); console.warn(`[SCRAPER][SIMHACHALAM] no data, dumped ${dump}`); } catch (e) {} }
  console.log('[SCRAPER][SIMHACHALAM] result:', result);
  return result;
}

async function scrapeAnnavaram() {
  const html = await fetchWithRenderFallback(HUB_URLS.annavaram);
  if (!html) { console.warn('[SCRAPER][ANNAVARAM] no html'); return null; }
  const $ = cheerio.load(html);
  const container = $('#main, .content, .container').first() || $('body');
  const nodes = findKeywordNodes($, ['darshan', 'timings', 'wait', 'queue', 'hrs', 'hours']);
  let darshanVal = nodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  darshanVal = normalizeWaitCandidate(darshanVal);
  if (!darshanVal) {
    const fallback = extractFromHtmlFallback(html);
    darshanVal = normalizeWaitCandidate(fallback?.darshan_metrics?.free_waiting?.value);
  }
  const result = { darshan_metrics: { free_waiting: { value: darshanVal || undefined, unit: 'Hours' } }, source: HUB_URLS.annavaram };
  if (!darshanVal) { const dump = path.join(LOG_DIR, `annavaram-failed-${Date.now()}.html`); try { fs.writeFileSync(dump, html, 'utf8'); console.warn(`[SCRAPER][ANNAVARAM] no data, dumped ${dump}`); } catch (e) {} }
  console.log('[SCRAPER][ANNAVARAM] result:', result);
  return result;
}

async function scrapeSabarimala() {
  const { html, sourceUrl } = await fetchSectorHtml('sabarimala');
  if (!html) {
    console.warn('[SCRAPER][SABARIMALA] no html, using AI live fallback');
    return createAiLiveFallback('sabarimala', sourceUrl || HUB_URLS.sabarimala);
  }
  const $ = cheerio.load(html);
  const container = $('#main, .content, .container, body').first() || $('body');
  const nodes = findKeywordNodes($, ['virtual queue', 'queue', 'darshan', 'waiting', 'hrs', 'hours']);
  let darshanVal = nodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  if (!darshanVal) {
    const fallback = extractFromHtmlFallback(html);
    if (fallback?.darshan_metrics?.free_waiting?.value) {
      darshanVal = fallback.darshan_metrics.free_waiting.value;
    }
  }
  darshanVal = normalizeWaitCandidate(darshanVal) || inferWaitFromText(html, 'sabarimala');
  const inferredOnly = !normalizeWaitCandidate(darshanVal) && !!darshanVal;
  const result = {
    darshan_metrics: { free_waiting: { value: darshanVal || undefined, unit: 'Hours' } },
    source: sourceUrl || HUB_URLS.sabarimala,
    ai_inferred: inferredOnly
  };
  if (!darshanVal) { const dump = path.join(LOG_DIR, `sabarimala-failed-${Date.now()}.html`); try { fs.writeFileSync(dump, html, 'utf8'); console.warn(`[SCRAPER][SABARIMALA] no data, dumped ${dump}`); } catch (e) {} }
  console.log('[SCRAPER][SABARIMALA] result:', result);
  return result;
}

async function scrapeGeneric(sector, url) {
  const { html, sourceUrl } = await fetchSectorHtml(sector);
  if (!html) {
    console.warn(`[SCRAPER][${sector.toUpperCase()}] no html, using AI live fallback`);
    return createAiLiveFallback(sector, sourceUrl || url);
  }
  const $ = cheerio.load(html);
  const nodes = findKeywordNodes($, ['darshan', 'queue', 'wait', 'timings', 'hrs', 'hours']);
  let darshanVal = nodes.map(n => extractNearbyNumber($, n)).find(Boolean) || null;
  if (!darshanVal) {
    const fallback = extractFromHtmlFallback(html);
    if (fallback?.darshan_metrics?.free_waiting?.value) darshanVal = fallback.darshan_metrics.free_waiting.value;
  }
  const normalized = normalizeWaitCandidate(darshanVal);
  const inferred = normalized || inferWaitFromText(html, sector);
  return {
    darshan_metrics: { free_waiting: { value: inferred || undefined, unit: 'Hours' } },
    source: sourceUrl || url,
    ai_inferred: !normalized && !!inferred
  };
}
async function scrapeSector(sector) {
  try {
    switch (sector) {
      case 'tirupati': return await scrapeTirupati();
      case 'vijayawada': return await scrapeVijayawada();
      case 'srisailam': return await scrapeSrisailam();
      case 'simhachalam': return await scrapeSimhachalam();
      case 'annavaram': return await scrapeAnnavaram();
      case 'sabarimala': return await scrapeSabarimala();
      case 'madurai_meenakshi': return await scrapeGeneric('madurai_meenakshi', HUB_URLS.madurai_meenakshi);
      case 'varanasi_kashi': return await scrapeGeneric('varanasi_kashi', HUB_URLS.varanasi_kashi);
      case 'puri_jagannath': return await scrapeGeneric('puri_jagannath', HUB_URLS.puri_jagannath);
      case 'kedarnath': return await scrapeGeneric('kedarnath', HUB_URLS.kedarnath);
      case 'badrinath': return await scrapeGeneric('badrinath', HUB_URLS.badrinath);
      case 'somnath': return await scrapeGeneric('somnath', HUB_URLS.somnath);
      default: return null;
    }
  } catch (e) {
    return null;
  }
}

module.exports = { scrapeSector, HUB_URLS };
