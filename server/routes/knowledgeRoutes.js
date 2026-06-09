// server/routes/knowledgeRoutes.js
// Exposes temple knowledge queries via the existing knowledgeService.

const express = require('express');
const router = express.Router();
const knowledgeService = require('../knowledgeService');

// GET /api/knowledge/temple?query=... – find temple by name or id
router.get('/temple', (req, res) => {
  const query = req.query.query;
  if (!query) return res.status(400).json({ ok: false, error: 'Missing query parameter' });
  const result = knowledgeService.getTempleInfo(query);
  if (!result) return res.status(404).json({ ok: false, error: 'Temple not found' });
  res.json({ ok: true, temple: result });
});

// GET /api/knowledge/temple/respond?query=...&langs=en,hi,te
router.get('/temple/respond', (req, res) => {
  const query = req.query.query;
  if (!query) return res.status(400).json({ ok: false, error: 'Missing query parameter' });
  const langsParam = req.query.langs || 'en';
  const langs = String(langsParam).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  try {
    const resp = knowledgeService.getTempleResponses(query, langs);
    if (!resp) return res.status(404).json({ ok: false, error: 'Temple not found' });
    res.json({ ok: true, result: resp });
  } catch (e) {
    console.error('[KNOWLEDGE ROUTE] respond error:', e);
    res.status(500).json({ ok: false, error: 'Failed to build responses' });
  }
});

// GET /api/knowledge/temple/compare?queryA=...&queryB=...
router.get('/temple/compare', (req, res) => {
  const { queryA, queryB } = req.query;
  if (!queryA || !queryB) return res.status(400).json({ ok: false, error: 'Missing queryA or queryB parameter' });
  try {
    const cmp = knowledgeService.compareTemples(queryA, queryB);
    res.json({ ok: true, result: cmp });
  } catch (e) {
    console.error('[KNOWLEDGE ROUTE] compare error:', e);
    res.status(500).json({ ok: false, error: 'Failed to compare temples' });
  }
});

// GET /api/knowledge/pooja?intent=... – recommend pooja based on intent
router.get('/pooja', (req, res) => {
  const intent = req.query.intent;
  if (!intent) return res.status(400).json({ ok: false, error: 'Missing intent parameter' });
  const rec = knowledgeService.getPoojaRecommendation(intent);
  if (!rec) return res.status(404).json({ ok: false, error: 'No recommendation found' });
  res.json({ ok: true, recommendation: rec });
});

// GET /api/knowledge/festivals – upcoming festivals
router.get('/festivals', (req, res) => {
  try {
    const upcoming = knowledgeService.getUpcomingFestivals();
    res.json({ ok: true, festivals: upcoming });
  } catch (e) {
    console.error('[KNOWLEDGE ROUTE] error:', e);
    res.status(500).json({ ok: false, error: 'Failed to retrieve festivals' });
  }
});

module.exports = router;
