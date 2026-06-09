// server/routes/routeRoutes.js
// Simple route‑planning placeholder. Returns a mock itinerary between two points.

const express = require('express');
const router = express.Router();

/**
 * GET /api/route/:origin/:destination
 * Returns a basic route plan (mocked). In production this would call a routing service like OpenRouteService.
 */
router.get('/:origin/:destination', (req, res) => {
  const { origin, destination } = req.params;
  // Very simple mock: return static steps.
  const steps = [
    { order: 1, instruction: `Start at ${origin}`, distance: 0 },
    { order: 2, instruction: `Travel towards ${destination}`, distance: 5 },
    { order: 3, instruction: `Arrive at ${destination}`, distance: 0 }
  ];
  return res.json({ ok: true, origin, destination, steps });
});

module.exports = router;
