const express = require('express');
const cors = require('cors');
require('dotenv').config();
// Normalize environment keys: prefer explicit OPENAI_API_KEY but fallback to primary/secondary or VITE vars if available.
if (!process.env.OPENAI_API_KEY) {
   process.env.OPENAI_API_KEY = process.env.OPENAI_PRIMARY_API_KEY || process.env.OPENAI_SECONDARY_API_KEY || process.env.VITE_OPENAI_API_KEY || process.env.VITE_GROQ_API_KEY || null;
}
// Allow picking OpenRouteService key from a VITE-prefixed variable if project stored it there
if (!process.env.OPENROUTESERVICE_API_KEY) {
   process.env.OPENROUTESERVICE_API_KEY = process.env.VITE_OPENROUTESERVICE_API_KEY || process.env.OPENROUTESERVICE_API_KEY || null;
}
const path = require('path');
const vectorStore = require('./vectorStore');
const knowledgeService = require('./knowledgeService');
const db = require('./db');
const fs = require('fs');
const multer = require('multer');
const { OpenAI } = require('openai');
const { fetchAllSectorsData, fetchRealTimeStatus } = require('./liveDataService');
const liveCache = require('./liveCache');

const app = express();
const PORT = process.env.PORT || 5000;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const LIVE_POLL_INTERVAL_MS = Number(process.env.LIVE_POLL_INTERVAL_MS || (10 * 60 * 1000));

app.use(cors());
app.use(express.json());
// Serve audio files from public/audio at /audio/<filename>
app.use('/audio', express.static(path.join(__dirname, '..', 'public', 'audio')));

// Temporary request-rate logger to spot frontend polling bursts.
const REQUEST_RATE_WINDOW_MS = 15 * 1000;
const requestRateCounters = new Map();
const REQUEST_RATE_LOG_FILE = path.join(__dirname, 'logs', 'request-rate.log');
const requestRateHistory = [];

const getRequestRateKey = (req) => {
   const originalUrl = String(req.originalUrl || req.url || '');
   const pathOnly = originalUrl.split('?')[0];

   if (pathOnly === '/api/live-sse') return 'live-sse';
   if (pathOnly === '/api/live-all') return 'live-all';
   if (pathOnly.startsWith('/api/live/')) return 'live-sector';
   if (pathOnly.startsWith('/api/temple/knowledge')) return 'temple-knowledge';
   if (pathOnly.startsWith('/api/ai/predict-prasadam/')) return 'predict-prasadam';
   if (pathOnly.startsWith('/api/ai/predict-transit/')) return 'predict-transit';
   return null;
};

setInterval(() => {
   if (requestRateCounters.size === 0) return;
   const snapshot = Array.from(requestRateCounters.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => `${key}=${count}`)
      .join(', ');
   const windowSeconds = Math.round(REQUEST_RATE_WINDOW_MS / 1000);
   const line = `[REQ-RATE][${windowSeconds}s][${new Date().toISOString()}] ${snapshot}`;
   console.log(line);
   requestRateHistory.push({
      timestamp: new Date().toISOString(),
      windowSeconds,
      counters: Object.fromEntries(requestRateCounters.entries())
   });
   if (requestRateHistory.length > 200) {
      requestRateHistory.shift();
   }
   fs.promises
      .mkdir(path.dirname(REQUEST_RATE_LOG_FILE), { recursive: true })
      .then(() => fs.promises.appendFile(REQUEST_RATE_LOG_FILE, `${line}\n`, 'utf8'))
      .catch((err) => {
         console.warn('[REQ-RATE] log file write failed:', err?.message || err);
      });
   requestRateCounters.clear();
}, REQUEST_RATE_WINDOW_MS).unref();

app.use((req, res, next) => {
   const key = getRequestRateKey(req);
   if (key) {
      requestRateCounters.set(key, (requestRateCounters.get(key) || 0) + 1);
      console.log(`[REQ] ${key} ${req.method} ${req.originalUrl}`);
   }
   next();
});

// Temporary debug endpoint for request-rate verification during optimization.
app.get('/api/debug/request-rate', (req, res) => {
   const max = Math.max(1, Math.min(200, Number(req.query.max || 20)));
   res.json({
      windowMs: REQUEST_RATE_WINDOW_MS,
      currentCounters: Object.fromEntries(requestRateCounters.entries()),
      recent: requestRateHistory.slice(-max)
   });
});


// File upload storage: save directly into public/audio
const audioStorage = multer.diskStorage({
   destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'public', 'audio')),
   filename: (req, file, cb) => {
      try {
         const rawName = (req.body && req.body.name) ? String(req.body.name).trim() : file.originalname;
         // sanitize filename
         const safe = rawName.replace(/[^a-zA-Z0-9 ._\-()]/g, '_');
         const ext = path.extname(file.originalname) || '.mp3';
         const finalName = safe.toLowerCase().endsWith(ext.toLowerCase()) ? safe : safe + ext;
         cb(null, finalName);
      } catch (e) { cb(null, file.originalname); }
   }
});
const upload = multer({ storage: audioStorage });
const transcriptionUpload = multer({ storage: multer.memoryStorage() });

// Upload an audio file to public/audio. Field name: 'file'. Optional form field 'name' to set filename.
app.post('/api/audio/upload', upload.single('file'), (req, res) => {
   if (!req.file) return res.status(400).json({ ok: false, error: 'no_file' });
   return res.json({ ok: true, filename: req.file.filename, url: `/audio/${req.file.filename}` });
});

// List audio files in public/audio. Optional ?search= to filter by substring.
app.get('/api/audio/list', (req, res) => {
   const dir = path.join(__dirname, '..', 'public', 'audio');
   fs.readdir(dir, (err, files) => {
      if (err) return res.status(500).json({ ok: false, error: 'read_failed' });
      const mp3s = files.filter(f => /\.(mp3|wav|ogg|m4a)$/i.test(f));
      const q = (req.query && req.query.search) ? String(req.query.search).toLowerCase() : null;
      const result = q ? mp3s.filter(f => f.toLowerCase().includes(q)) : mp3s;
      res.json({ ok: true, files: result });
   });
});

// Transcribe an uploaded audio file using OpenAI Whisper.
app.post('/api/stt/transcribe', transcriptionUpload.single('audio'), async (req, res) => {
   if (!req.file) return res.status(400).json({ ok: false, error: 'no_audio' });
   if (!openai) return res.status(501).json({ ok: false, error: 'openai_key_required' });

   const ext = path.extname(req.file.originalname || '.wav') || '.wav';
   const tempPath = path.join(__dirname, '..', 'tmp', `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);

   try {
      await fs.promises.mkdir(path.dirname(tempPath), { recursive: true });
      await fs.promises.writeFile(tempPath, req.file.buffer);
      const transcription = await openai.audio.transcriptions.create({
         file: fs.createReadStream(tempPath),
         model: 'whisper-1',
         language: req.body.language || undefined,
         prompt: req.body.prompt || undefined,
         response_format: 'json'
      });
      return res.json({
         ok: true,
         provider: 'openai',
         model: 'whisper-1',
         transcript: transcription.text,
         language: transcription.language || req.body.language || null
      });
   } catch (err) {
      return res.status(502).json({ ok: false, error: 'transcription_failed', detail: err.message });
   } finally {
      fs.promises.unlink(tempPath).catch(() => {});
   }
});

   // Convenience endpoint: find an audio file by name and return a playable URL.
   // Example: GET /api/audio/play?name=suprabhatam  -> { ok:true, filename, url }
   // Optional: add `?redirect=1` to receive a 302 redirect to the file URL.
   app.get('/api/audio/play', (req, res) => {
      const dir = path.join(__dirname, '..', 'public', 'audio');
      const q = (req.query && req.query.name) ? String(req.query.name).toLowerCase().trim() : null;
      if (!q) return res.status(400).json({ ok: false, error: 'missing_name' });
      fs.readdir(dir, (err, files) => {
         if (err) return res.status(500).json({ ok: false, error: 'read_failed' });
         const mp3s = files.filter(f => /\.(mp3|wav|ogg|m4a)$/i.test(f));
         const match = mp3s.find(f => f.toLowerCase().includes(q));
         if (!match) return res.status(404).json({ ok: false, error: 'not_found' });
         const url = `/audio/${encodeURIComponent(match)}`;
         if (req.query && (req.query.redirect === '1' || req.query.redirect === 'true')) return res.redirect(302, url);
         return res.json({ ok: true, filename: match, url });
      });
   });

// ==========================================
// 🚀 MODULAR ROUTES
// ==========================================

const dbRoutes         = require('./routes/dbRoutes');
const aiRoutes         = require('./routes/aiRoutes');
const telemetryRoutes  = require('./routes/telemetryRoutes');
const navigationRoutes = require('./routes/navigationRoutes');
const searchRoutes = require('./routes/searchRoutes');
const tripRoutes = require('./routes/tripRoutes');
const crowdRoutes = require('./routes/crowdRoutes');
const routeRoutes = require('./routes/routeRoutes');
const problemRoutes = require('./routes/problemRoutes');
const knowledgeRoutes = require('./routes/knowledgeRoutes');

app.use('/api', dbRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/rag', aiRoutes);

// Ticker-specific route registered BEFORE telemetryRoutes to prevent
// telemetryRoutes'/live/:sector' from matching '/api/live-all' with sector='all'
app.get('/api/live-all', async (req, res) => {
   try {
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      res.set('Surrogate-Control', 'no-store');

      // 1. Serve live-all aggregate cache if warm
      const cached = liveCache.get('live-all');
      if (cached) {
         return res.json({ sectors: cached, timestamp: new Date().toISOString(), cached: true });
      }

      // 2. Build from per-sector caches (instantly available for sectors already scraped by boot poller)
      const HUB_KEYS = Object.keys(require('./scrapers').HUB_URLS);
      const partialResult = {};
      let allHit = true;
      for (const s of HUB_KEYS) {
         const sc = liveCache.get(`live-${s}`);
         if (sc) {
            partialResult[s] = sc;
         } else {
            allHit = false;
            // Return unavailable placeholder so response is immediate
            partialResult[s] = { sector: s, isLive: false, availability: 'unavailable', reason: 'Warming up...', grid_health: null, timestamp: new Date().toISOString() };
         }
      }

      // 3. Return partial result immediately; set short cache so next request gets fresh aggregate
      liveCache.set('live-all', partialResult, allHit ? 60 : 5);
      return res.json({ sectors: partialResult, timestamp: new Date().toISOString(), cached: false, partial: !allHit });
   } catch (err) {
      return res.status(500).json({ error: 'Global telemetry failed' });
   }
});

app.use('/api', telemetryRoutes);
app.use('/api', navigationRoutes);
app.use('/api/trip', tripRoutes);
app.use('/api', problemRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/crowd', crowdRoutes);
app.use('/api/route', routeRoutes);

// Reliable POI proxy endpoint for map queries like "hospitals in Vijayawada"
app.get('/api/search/poi', async (req, res) => {
   try {
      const q = String(req.query?.q || '').trim();
      const limitRaw = Number(req.query?.limit);
      const limit = Number.isFinite(limitRaw) ? Math.min(30, Math.max(1, limitRaw)) : 20;
      if (!q) return res.status(400).json({ ok: false, error: 'missing_q' });

      const fetchPoi = async (searchQuery) => {
         const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=${limit}&q=${encodeURIComponent(searchQuery)}`;
         const r = await fetch(url, {
            headers: {
               Accept: 'application/json',
               'User-Agent': 'Darshnam_AI_Server/1.0'
            }
         });
         if (!r.ok) throw new Error(`nominatim_${r.status}`);
         const data = await r.json();
         return Array.isArray(data) ? data : [];
      };

      const normalizePoiQuery = (rawQuery) => {
         return String(rawQuery || '')
            .replace(/\b(around me|near me|close to me|nearby me)\b/gi, ' in ')
            .replace(/\b(around|nearby|closest)\b/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();
      };

      const normalizedQuery = normalizePoiQuery(q);
      let results = await fetchPoi(normalizedQuery || q);
      if (results.length === 0) {
         const simplified = (normalizedQuery || q)
            .replace(/\b(hospitals|restaurants|hotels|atms|pharmacies|temples|parks|malls|lodges|toilets|restrooms)\b/gi, (m) => m.replace(/s$/i, ''))
            .replace(/\s+/g, ' ')
            .trim();
         if (simplified && simplified.toLowerCase() !== (normalizedQuery || q).toLowerCase()) {
            results = await fetchPoi(simplified);
         }
      }

      const normalized = results
         .map((item) => {
            const lat = Number(item.lat);
            const lon = Number(item.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
            return {
               lat,
               lon,
               display_name: item.display_name || item.name || q,
               name: item.name || item.display_name || q,
               type: item.type || null,
               class: item.class || null
            };
         })
         .filter(Boolean);

      return res.json({ ok: true, query: q, count: normalized.length, results: normalized });
   } catch (e) {
      console.error('[POI SEARCH] failed:', e.message);
      return res.status(500).json({ ok: false, error: 'poi_search_failed' });
   }
});

// (live-all moved above telemetryRoutes to avoid /live/:sector catching /live-all)

// Debug: stat an audio file by name (URL-encoded) to verify filesystem visibility
app.get('/__audio_stat', (req, res) => {
   const f = req.query && req.query.file;
   if (!f) return res.status(400).json({ ok: false, error: 'missing_file' });
   try {
      const name = decodeURIComponent(String(f));
      const full = path.join(__dirname, '..', 'public', 'audio', name);
      fs.stat(full, (err, st) => {
         if (err) return res.status(404).json({ ok: false, error: err.message, path: full });
         return res.json({ ok: true, path: full, size: st.size, mtime: st.mtime });
      });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// Fetch live data for a single sector (e.g. /api/live/tirupati?force=1)
app.get('/api/live/:sector', async (req, res) => {
   const sector = String(req.params.sector || '').toLowerCase();
   const force = req.query && (req.query.force === '1' || req.query.force === 'true');
   if (!sector) return res.status(400).json({ ok: false, error: 'missing_sector' });
   try {
      const data = await fetchRealTimeStatus(sector, force);
      return res.json({ ok: true, sector, data });
   } catch (e) {
      return res.status(500).json({ ok: false, error: e.message });
   }
});

// Push live data (webhook) into the live cache: POST { sector, payload, ttl }
app.post('/api/live/update', express.json(), async (req, res) => {
   try {
      const body = req.body || {};
      const sector = String(body.sector || '').toLowerCase();
      const payload = body.payload;
      if (!sector || !payload) return res.status(400).json({ ok: false, error: 'missing_sector_or_payload' });
      const key = `live-${sector}`;
      const entry = Object.assign({ source: 'push', timestamp: new Date().toISOString(), sector }, payload);
      const ttl = (typeof body.ttl === 'number') ? body.ttl : 120;
      // set in-memory cache
      liveCache.set(key, entry, ttl);
      // persist to DB for history/audit and restart survival
      try {
         await db.query(`INSERT INTO live_status (sector, payload, source, ttl_seconds) VALUES ($1, $2, $3, $4)` , [sector, payload, entry.source, ttl]);
      } catch (dbErr) {
         console.warn('[LIVE UPDATE] DB persist failed', dbErr && dbErr.message);
      }
      return res.json({ ok: true, sector, ttl });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

// Server-Sent Events endpoint
app.get('/api/live-sse', async (req, res) => {
   res.setHeader('Content-Type', 'text/event-stream');
   res.setHeader('Cache-Control', 'no-cache');
   res.setHeader('Connection', 'keep-alive');
   res.flushHeaders && res.flushHeaders();

   const sendPayload = (payload) => {
      try { res.write(`data: ${JSON.stringify(payload)}\n\n`); } catch (e) { }
   };

   // initial snapshot
   (async () => {
      try {
         const data = await fetchAllSectorsData();
         sendPayload(data);
      } catch (e) { }
   })();

   const interval = setInterval(async () => {
      try {
         const data = await fetchAllSectorsData();
         sendPayload({ ...data, type: 'GLOBAL_PULSE' });
      } catch (e) { }
   }, 60000);

   req.on('close', () => clearInterval(interval));
});

let runtimeInitialized = false;
let livePollerStarted = false;

async function initializeRuntime() {
   if (runtimeInitialized) return;

   // Initialize vector store and load temple knowledge for semantic search
   try {
      await vectorStore.init();
      const knowledgePath = path.join(__dirname, 'data', 'templeKnowledge.json');
      const raw = fs.readFileSync(knowledgePath, 'utf8');
      const parsed = JSON.parse(raw);
      const docs = (parsed.templeKnowledge || []).map(t => ({
         id: t.id,
         text: `${t.name}. ${t.history}. ${t.darshan_details ? t.darshan_details.timings : ''}`,
         metadata: t
      }));
      await vectorStore.addDocuments(docs);
      console.log('[VECTOR STORE] Loaded', docs.length, 'documents');
   } catch (e) {
      console.error('[VECTOR STORE] Failed to load knowledge:', e);
   }

   // Ensure query cache table exists for injected/cached query responses
   try {
      await db.query(`CREATE TABLE IF NOT EXISTS query_cache (
         cache_id SERIAL PRIMARY KEY,
         query_text TEXT,
         normalized_text TEXT UNIQUE,
         response JSONB,
         source VARCHAR(50),
         hit_count INT DEFAULT 1,
         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
         last_hit TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`);
      console.log('[DB] query_cache table ensured');
   } catch (e) {
      console.error('[DB] Failed to ensure query_cache table', e.message);
   }

   runtimeInitialized = true;

   // Keep local long-running node server warm with periodic refreshes.
   if (!livePollerStarted && !process.env.VERCEL) {
      try {
         const runPoller = () => {
            fetchAllSectorsData(true).catch((e) => console.warn('[LIVE POLLER] fetchAllSectorsData failed', e && e.message));
         };
         runPoller();
         setInterval(runPoller, LIVE_POLL_INTERVAL_MS);
         livePollerStarted = true;
         console.log(`[LIVE POLLER] started (${Math.round(LIVE_POLL_INTERVAL_MS / 60000)} minute interval, forced refresh + immediate boot warm)`);
      } catch (e) {
         console.warn('[LIVE POLLER] failed to start', e && e.message);
      }
   }
}

if (require.main === module) {
   app.listen(PORT, async () => {
      await initializeRuntime();
      console.log(`🚀 Mission Control Scraper Backend running on http://localhost:${PORT}`);
      console.log(`🏰 PostgreSQL Sacred Link Active: ${process.env.DB_NAME}`);
   });
} else {
   // Serverless runtimes import the app; initialize shared resources once per warm instance.
   initializeRuntime().catch((e) => {
      console.warn('[INIT] runtime init failed in serverless import', e && e.message);
   });
}

app.get('/__ping', (req, res) => {
   res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Debug: list registered routes
app.get('/__routes', (req, res) => {
   try {
      const routes = [];
      const stack = (app.router && app.router.stack) || (app._router && app._router.stack);
      if (stack) {
         stack.forEach((middleware) => {
            if (middleware.route) {
               // routes registered directly on the app
               routes.push({ path: middleware.route.path, methods: middleware.route.methods });
            } else if (middleware.name === 'router' && middleware.handle && middleware.handle.stack) {
               // router middleware
               middleware.handle.stack.forEach((handler) => {
                  if (handler.route) routes.push({ path: handler.route.path, methods: handler.route.methods });
               });
            }
         });
      }
      res.json({ ok: true, routes });
   } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
});

// Quick compatibility endpoints for darshan timings (fallback in case aiRoutes isn't mounted correctly)
app.get('/api/ai/all-darshan-timings', (req, res) => {
   try {
      const raw = fs.readFileSync(path.join(__dirname, 'data', 'templeKnowledge.json'), 'utf8');
      const parsed = JSON.parse(raw);
      const entries = Array.isArray(parsed) ? parsed : (parsed.templeKnowledge || []);
      const out = entries.map(e => ({ id: e.id || (e.name||'').toLowerCase().replace(/\s+/g,'_'), name: e.name, timings: (e.darshan_details && e.darshan_details.timings) || null, daily_schedule: e.daily_schedule || null }));
      return res.json({ ok: true, count: out.length, data: out });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

app.post('/api/ai/find-temple-timings', express.json(), async (req, res) => {
   try {
      const text = String((req.body && req.body.text) || req.query.text || '').toLowerCase().trim();
      if (!text) return res.status(400).json({ ok: false, error: 'missing_text' });
      const raw = fs.readFileSync(path.join(__dirname, 'data', 'templeKnowledge.json'), 'utf8');
      const parsed = JSON.parse(raw);
      const entries = Array.isArray(parsed) ? parsed : (parsed.templeKnowledge || []);
      const found = entries.filter(e => (e.name||'').toLowerCase().includes(text) || (e.id||'').toLowerCase().includes(text)).slice(0,5).map(e=>({ id: e.id, name: e.name, timings: e.darshan_details && e.darshan_details.timings }));

      // Attempt to attach live-status if we can identify a sector
      let live = null;
      const sectorKeys = ['tirupati','sabarimala','vijayawada','srisailam','simhachalam','annavaram','madurai_meenakshi','varanasi_kashi','puri_jagannath','kedarnath','badrinath','somnath'];
      const detectSector = (t) => sectorKeys.find(k => t.includes(k) || (t.indexOf(k.replace('_',' ')) !== -1));
      const joined = (found && found.length) ? found.map(f => ((f.id||'') + ' ' + (f.name||'')).toLowerCase()).join(' ') : '';
      const candidate = (joined && joined.length) ? joined : text;
      const sector = detectSector(candidate) || detectSector(text) || null;
      if (sector) {
         try {
            live = await fetchRealTimeStatus(sector).catch(()=>null);
         } catch (e) { live = null; }
      }

      return res.json({ ok: true, matches: found, live });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});

app.get('/api/ai/rag-timings', (req, res) => {
   try {
      const q = String(req.query.q || req.query.query || '').trim().toLowerCase();
      if (!q) return res.status(400).json({ ok: false, error: 'missing_query' });
      const embPath = path.join(__dirname, 'data', 'darshan_embeddings.json');
      if (!fs.existsSync(embPath)) return res.status(501).json({ ok: false, error: 'embeddings_not_built' });
      const raw = fs.readFileSync(embPath, 'utf8');
      const json = JSON.parse(raw);
      const simple = (json.corpus || []).filter(c => (c.name||'').toLowerCase().includes(q) || (c.text||'').toLowerCase().includes(q)).slice(0,5);
      return res.json({ ok: true, provider: 'simple', matches: simple });
   } catch (e) { return res.status(500).json({ ok: false, error: e.message }); }
});
