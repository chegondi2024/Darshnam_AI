// server/routes/crowdRoutes.js
// Simple crowd‑prediction endpoint. Uses temple knowledge to return estimated wait times.

const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Load temple knowledge (could be cached in production).
const KNOWLEDGE_PATH = path.join(__dirname, '..', 'data', 'templeKnowledge.json');
function loadKnowledge() {
  try {
    const data = fs.readFileSync(KNOWLEDGE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('[CROWD] Failed to load knowledge:', e);
    return { templeKnowledge: [] };
  }
}

/**
 * GET /api/crowd/:templeId
 * Returns an estimated wait time and best‑time slots for the given temple.
 */
router.get('/:templeId', (req, res) => {
  const { templeId } = req.params;
  const { templeKnowledge } = loadKnowledge();
  const temple = templeKnowledge.find(t => t.id === templeId);
  if (!temple) {
    return res.status(404).json({ ok: false, error: 'temple_not_found' });
  }
  // Use the "mission_strategy.best_time_slots" if present, otherwise a generic estimate.
  const bestSlots = (temple.mission_strategy && temple.mission_strategy.best_time_slots) || 'Varies';
  const waitEst = (temple.mission_strategy && temple.mission_strategy.wait_estimation) || 'Unknown';
  return res.json({
    ok: true,
    templeId,
    name: temple.name,
    bestTimeSlots: bestSlots,
    waitEstimation: waitEst
  });
});

module.exports = router;
