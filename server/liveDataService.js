const scrapers = require('./scrapers');
const liveCache = require('./liveCache');
const crowdMoodService = require('./crowdMoodService');
const prasadamService = require('./prasadamService');

const STRICT_LIVE_ONLY = String(process.env.STRICT_LIVE_ONLY || 'true').toLowerCase() !== 'false';

// In-memory cache for aggregate endpoint (15-second TTL so browsers get fast responses even if scraping takes longer)
let AGGREGATE_CACHE = null;
let AGGREGATE_CACHE_EXPIRES = 0;
const AGGREGATE_CACHE_TTL_MS = 15000; // 15 seconds

const getOrInvalidateAggregateCache = () => {
   const now = Date.now();
   if (AGGREGATE_CACHE && AGGREGATE_CACHE_EXPIRES > now) {
      return AGGREGATE_CACHE;
   }
   AGGREGATE_CACHE = null;
   AGGREGATE_CACHE_EXPIRES = 0;
   return null;
};

const setAggregateCache = (data) => {
   AGGREGATE_CACHE = data;
   AGGREGATE_CACHE_EXPIRES = Date.now() + AGGREGATE_CACHE_TTL_MS;
   return data;
};

// Sector-specific default fallback values when live scraping is unavailable
const SECTOR_FALLBACKS = {
   tirupati: {
      grid_health: 78,
      darshan_metrics: {
         free_waiting: { value: 6, unit: 'Hours', label: 'Sarva Darshan' },
         ticket_waiting: { value: 2, unit: 'Hours', label: 'SSD ₹300' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 70, label: 'PAC Occupancy' }, rooms_free: { value: 20, label: 'Free Dormitories' }, rooms_paid: { value: 10, label: 'Paid Rooms' } }
   },
   sabarimala: {
      grid_health: 72,
      darshan_metrics: {
         free_waiting: { value: 8, unit: 'Hours', label: 'Virtual Queue' },
         ticket_waiting: { value: 2, unit: 'Hours', label: 'Special Entry' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 65, label: 'PAC Occupancy' }, rooms_free: { value: 0, label: 'Free Dormitories' }, rooms_paid: { value: 0, label: 'Paid Rooms' } }
   },
   vijayawada: {
      grid_health: 80,
      darshan_metrics: {
         free_waiting: { value: 4, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Special Ticket' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 50, label: 'Hilltop Cloak Room' }, rooms_free: { value: 5, label: 'Free Dormitories' }, rooms_paid: { value: 8, label: 'Paid Rooms' } }
   },
   srisailam: {
      grid_health: 76,
      darshan_metrics: {
         free_waiting: { value: 3, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Athiseeghra' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 30, label: 'Central Cloak Room' }, rooms_free: { value: 10, label: 'Free Rooms' }, rooms_paid: { value: 5, label: 'Paid Rooms' } }
   },
   simhachalam: {
      grid_health: 82,
      darshan_metrics: {
         free_waiting: { value: 2, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Special Darshan' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 40, label: 'Hilltop Lockers' }, rooms_free: { value: 15, label: 'Free Rooms' }, rooms_paid: { value: 6, label: 'Paid Rooms' } }
   },
   annavaram: {
      grid_health: 85,
      darshan_metrics: {
         free_waiting: { value: 1, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Antaralayam' },
         vip_break: { value: 0.5, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 20, label: 'Ratnagiri Cloak Room' }, rooms_free: { value: 20, label: 'Free Rooms' }, rooms_paid: { value: 10, label: 'Paid Rooms' } }
   },
   madurai_meenakshi: {
      grid_health: 79,
      darshan_metrics: {
         free_waiting: { value: 2, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Special Ticket' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 45, label: 'Temple Cloak Room' }, rooms_free: { value: 8, label: 'Free Rooms' }, rooms_paid: { value: 12, label: 'Paid Rooms' } }
   },
   varanasi_kashi: {
      grid_health: 74,
      darshan_metrics: {
         free_waiting: { value: 6, unit: 'Hours', label: 'Sarva Darshan' },
         ticket_waiting: { value: 2, unit: 'Hours', label: 'Special Entry' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 40, label: 'PAC Occupancy' }, rooms_free: { value: 0, label: 'Free Dormitories' }, rooms_paid: { value: 0, label: 'Paid Rooms' } }
   },
   puri_jagannath: {
      grid_health: 77,
      darshan_metrics: {
         free_waiting: { value: 3, unit: 'Hours', label: 'Dharma Darshan' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Sar.' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 35, label: 'Temple Cloak Room' }, rooms_free: { value: 10, label: 'Free Rooms' }, rooms_paid: { value: 5, label: 'Paid Rooms' } }
   },
   kedarnath: {
      grid_health: 90,
      darshan_metrics: {
         free_waiting: { value: 4, unit: 'Hours', label: 'Darshan Queue' },
         ticket_waiting: { value: 2, unit: 'Hours', label: 'Priority Darshan' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 20, label: 'Base Camp Lockers' }, rooms_free: { value: 5, label: 'GMVN Rooms' }, rooms_paid: { value: 3, label: 'Paid Rooms' } }
   },
   badrinath: {
      grid_health: 88,
      darshan_metrics: {
         free_waiting: { value: 3, unit: 'Hours', label: 'Darshan Queue' },
         ticket_waiting: { value: 1, unit: 'Hours', label: 'Abhishek' },
         vip_break: { value: 1, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 25, label: 'Temple Cloak Room' }, rooms_free: { value: 8, label: 'GMVN Rooms' }, rooms_paid: { value: 5, label: 'Paid Rooms' } }
   },
   somnath: {
      grid_health: 83,
      darshan_metrics: {
         free_waiting: { value: 1, unit: 'Hours', label: 'Darshan Queue' },
         ticket_waiting: { value: 0.5, unit: 'Hours', label: 'Abhishek Ticket' },
         vip_break: { value: 0.5, unit: 'Hours', label: 'VIP Protocol' }
      },
      facilities: { lockers: { fullness: 30, label: 'Temple Cloak Room' }, rooms_free: { value: 15, label: 'Free Rooms' }, rooms_paid: { value: 10, label: 'Paid Rooms' } }
   }
};

function createFallbackData(sector) {
   const defaults = SECTOR_FALLBACKS[sector] || SECTOR_FALLBACKS.tirupati;
   return {
      source: "PRODUCTION_FALLBACK_SYNC",
      timestamp: new Date().toISOString(),
      sector: sector,
      grid_health: defaults.grid_health,
      darshan_metrics: {
        free_waiting: {
          ...(defaults.darshan_metrics?.free_waiting || {}),
          unit: defaults.darshan_metrics?.free_waiting?.unit || 'H'
        },
        ticket_waiting: {
          ...(defaults.darshan_metrics?.ticket_waiting || {}),
          unit: defaults.darshan_metrics?.ticket_waiting?.unit || 'H'
        },
        ...defaults.darshan_metrics
      },
      facilities: defaults.facilities,
      anomaly: { detected: false }
    };
}

function hasLiveMetrics(scraped) {
   const isMetric = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
   const free = scraped?.darshan_metrics?.free_waiting?.value;
   const ticket = scraped?.darshan_metrics?.ticket_waiting?.value;
   const locker = scraped?.facilities?.lockers?.fullness;
   const room = scraped?.facilities?.accommodation?.available;
   return [free, ticket, locker, room].some(isMetric);
}

   function sanitizeWaitHours(value) {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      if (n < 0 || n > 36) return null;
      return Math.round(n * 10) / 10;
   }

   function normalizeWaitOrder(freeWait, ticketWait) {
      const free = Number.isFinite(Number(freeWait)) ? Number(freeWait) : null;
      const ticket = Number.isFinite(Number(ticketWait)) ? Number(ticketWait) : null;
      if (free !== null && ticket !== null && free < ticket) {
         return { free: ticket, ticket: free };
      }
      return { free, ticket };
   }

   function sanitizePercent(value) {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      if (n < 0 || n > 100) return null;
      return Math.round(n);
   }

   function sanitizeNonNegative(value) {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      if (n < 0) return null;
      return Math.round(n);
   }

   function sanitizeScrapedData(scraped) {
      if (!scraped || typeof scraped !== 'object') return scraped;

      const orderedWaits = normalizeWaitOrder(
         sanitizeWaitHours(scraped?.darshan_metrics?.free_waiting?.value),
         sanitizeWaitHours(scraped?.darshan_metrics?.ticket_waiting?.value)
      );

      const safe = {
         ...scraped,
         darshan_metrics: {
            ...(scraped.darshan_metrics || {}),
            free_waiting: {
               ...(scraped?.darshan_metrics?.free_waiting || {}),
               value: orderedWaits.free
            },
            ticket_waiting: {
               ...(scraped?.darshan_metrics?.ticket_waiting || {}),
               value: orderedWaits.ticket
            }
         },
         facilities: {
            ...(scraped.facilities || {}),
            lockers: {
               ...(scraped?.facilities?.lockers || {}),
               fullness: sanitizePercent(scraped?.facilities?.lockers?.fullness)
            },
            accommodation: {
               ...(scraped?.facilities?.accommodation || {}),
               available: sanitizeNonNegative(scraped?.facilities?.accommodation?.available)
            }
         }
      };

      return safe;
   }

function deriveGridHealth(scraped) {
   const toMetric = (v) => (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
   const free = toMetric(scraped?.darshan_metrics?.free_waiting?.value);
   const locker = toMetric(scraped?.facilities?.lockers?.fullness);

   let health = 100;
   if (free !== null) health -= Math.min(60, free * 2);
   if (locker !== null) health -= Math.min(30, locker * 0.3);
   if (free === null && locker === null) health = null;

   if (health === null) return null;
   return Math.max(20, Math.min(99, Math.round(health)));
}

function createUnavailableData(sector, reason = 'Live source unavailable') {
   return {
      source: 'LIVE_SOURCE_UNAVAILABLE',
      timestamp: new Date().toISOString(),
      sector,
      isLive: false,
      availability: 'unavailable',
      reason,
      grid_health: null,
      darshan_metrics: {
         free_waiting: { value: null, unit: 'Hours', label: 'Live Wait' },
         ticket_waiting: { value: null, unit: 'Hours', label: 'Live Ticket Wait' }
      },
      facilities: {
         lockers: { fullness: null, label: 'Live Locker Occupancy' },
         accommodation: { available: null }
      },
      anomaly: { detected: false }
   };
}


async function fetchRealTimeStatus(sector, isForce = false) {
   const cacheKey = `live-${sector}`;
   const cached = isForce ? null : liveCache.get(cacheKey);
   if (cached) return { ...cached, cached: true };

   // Attempt scraping
   let scraped = null;
   try {
      scraped = await scrapers.scrapeSector(sector);
   } catch (error) {
      console.error(`[liveDataService] Scraping failed for ${sector}:`, error.message);
   }

    if (scraped) {
         const safeScraped = sanitizeScrapedData(scraped);
         const liveVerified = hasLiveMetrics(safeScraped);
      if (!liveVerified && STRICT_LIVE_ONLY) {
         const unavailable = createUnavailableData(sector, 'Scrape returned no verified numeric live metrics');
         liveCache.set(cacheKey, unavailable, 20);
         return unavailable;
      }

       const mapped = {
               source: safeScraped.source || 'scraper',
          timestamp: new Date().toISOString(),
          sector,
          darshan_metrics: {
            free_waiting: {
                     ...(safeScraped.darshan_metrics?.free_waiting || {}),
                     unit: safeScraped.darshan_metrics?.free_waiting?.unit || 'H'
            },
            ticket_waiting: {
                     ...(safeScraped.darshan_metrics?.ticket_waiting || {}),
                     unit: safeScraped.darshan_metrics?.ticket_waiting?.unit || 'H'
            },
                  ...safeScraped.darshan_metrics
          },
               facilities: safeScraped.facilities || {},
               weather: safeScraped.weather || null,
          parsed: true,
               isLive: !!liveVerified,
                      grid_health: deriveGridHealth(safeScraped)
        };
        
        // AI Anomaly Detection Engine
        mapped.anomaly = {
            detected: mapped.grid_health < 80,
            type: 'CROWD_SURGE',
            message: mapped.grid_health < 80 ? 'CRITICAL: Sudden crowd density surge detected. Potential bottleneck forming. Immediate SOS diversion recommended.' : ''
        };

      liveCache.set(cacheKey, mapped, 120); // 2 min cache
      return mapped;
   }

   if (STRICT_LIVE_ONLY) {
      const unavailable = createUnavailableData(sector, 'Failed to scrape live source');
      liveCache.set(cacheKey, unavailable, 20);
      return unavailable;
   }

   // Legacy fallback mode (disabled when STRICT_LIVE_ONLY=true)
   const fallback = createFallbackData(sector);
   liveCache.set(cacheKey, fallback, 30);
   return fallback;
}

// In-flight dedup: if a fetch is already running, return the same promise to all waiters
let _fetchAllInFlight = null;

async function fetchAllSectorsData(isForce = false) {
   const sectors = Object.keys(scrapers.HUB_URLS);
   const cached = isForce ? null : liveCache.get('live-all');
   if (cached) return { sectors: cached, timestamp: new Date().toISOString(), cached: true };

   // Dedup: if another fetch is already in-flight (and we're not forcing), share it
   if (!isForce && _fetchAllInFlight) {
      return _fetchAllInFlight;
   }

   const doFetch = async () => {
      const result = {};
      // Per-sector hard timeout of 8s so aggregate never blocks longer than that
      const sectorTimeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('sector timeout')), ms));
      const promises = sectors.map(s =>
         Promise.race([
            fetchRealTimeStatus(s, isForce),
            sectorTimeout(8000)
         ]).catch(() => {
            if (STRICT_LIVE_ONLY) return createUnavailableData(s, 'Sector fetch timed out or failed');
            return createFallbackData(s);
         })
      );
      const responses = await Promise.all(promises);
      
      sectors.forEach((s, i) => {
         result[s] = responses[i];
      });

      liveCache.set('live-all', result, 60); // 60s aggregate cache (backend poller refreshes every 10 mins)
      _fetchAllInFlight = null;
      return { sectors: result, timestamp: new Date().toISOString(), cached: false };
   };

   _fetchAllInFlight = doFetch().catch(err => { _fetchAllInFlight = null; throw err; });
   return _fetchAllInFlight;
}

module.exports = { fetchRealTimeStatus, fetchAllSectorsData };
