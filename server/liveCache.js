const NodeCache = require('node-cache');
// Simple in-memory cache for live data with TTL
const cache = new NodeCache({ stdTTL: 15, checkperiod: 5 }); // 15s TTL

module.exports = {
  get: (key) => cache.get(key),
  set: (key, val, ttl) => cache.set(key, val, ttl),
  del: (key) => cache.del(key)
};
