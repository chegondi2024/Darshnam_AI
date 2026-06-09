// server/routes/searchRoutes.js
// Provides a simple semantic search endpoint using the in‑memory vector store.

const express = require('express');
const router = express.Router();
const fetch = global.fetch || require('node-fetch');

// Vector store abstraction (placeholder implementation).
const vectorStore = require('../vectorStore');

/**
 * POST /api/search
 * Body: { query: string, topK?: number }
 * Returns top‑K most similar document snippets from the temple knowledge base.
 */
router.post('/', async (req, res) => {
  try {
    const { query, topK } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ ok: false, error: 'Missing or invalid "query"' });
    }
    const k = Number(topK) > 0 ? Number(topK) : 5;
    const results = await vectorStore.semanticSearch(query, k);
    return res.json({ ok: true, query, results });
  } catch (e) {
    console.error('[SEARCH ROUTE] error:', e);
    return res.status(500).json({ ok: false, error: 'search_failed' });
  }
});

/**
 * GET /api/search/poi?q=hospital in Vijayawada&limit=20
 * Server-side proxy for POI geosearch to avoid browser-side provider throttling/CORS issues.
 */
router.get('/poi', async (req, res) => {
  try {
    const q = String(req.query?.q || '').trim();
    const limitRaw = Number(req.query?.limit);
    const limit = Number.isFinite(limitRaw) ? Math.min(30, Math.max(1, limitRaw)) : 20;

    if (!q) {
      return res.status(400).json({ ok: false, error: 'missing_q' });
    }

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
    console.error('[SEARCH ROUTE] /poi error:', e.message);
    return res.status(500).json({ ok: false, error: 'poi_search_failed' });
  }
});

module.exports = router;
