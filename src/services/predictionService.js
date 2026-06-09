/**
 * SACRED GRID PREDICTION ENGINE v2.0 (SGPE)
 * Predicts darshan wait times based on historical peak patterns,
 * live grid health, time of day, sector-specific crowd dynamics,
 * and a real-time queue pressure simulation for each facility node.
 */

// ─── Sector Crowd Profiles ────────────────────────────────────────────────
const SECTOR_CONFIGS = {
  tirupati:         { baseWait: 12, peakWeight: 1.8, shoulderWeight: 1.2, festivalSurge: 2.4, name: 'Tirupati', capacity: 60000 },
  vijayawada:       { baseWait: 3,  peakWeight: 1.5, shoulderWeight: 1.1, festivalSurge: 1.8, name: 'Vijayawada', capacity: 30000 },
  srisailam:        { baseWait: 5,  peakWeight: 1.6, shoulderWeight: 1.2, festivalSurge: 2.0, name: 'Srisailam', capacity: 25000 },
  simhachalam:      { baseWait: 2,  peakWeight: 1.4, shoulderWeight: 1.1, festivalSurge: 1.6, name: 'Simhachalam', capacity: 20000 },
  annavaram:        { baseWait: 2,  peakWeight: 1.3, shoulderWeight: 1.0, festivalSurge: 1.5, name: 'Annavaram', capacity: 18000 },
  sabarimala:       { baseWait: 18, peakWeight: 2.2, shoulderWeight: 1.5, festivalSurge: 3.0, name: 'Sabarimala', capacity: 80000 },
  madurai_meenakshi:{ baseWait: 4,  peakWeight: 1.6, shoulderWeight: 1.2, festivalSurge: 2.2, name: 'Madurai Meenakshi', capacity: 35000 },
  varanasi_kashi:   { baseWait: 6,  peakWeight: 1.7, shoulderWeight: 1.3, festivalSurge: 2.5, name: 'Varanasi Kashi', capacity: 50000 },
  puri_jagannath:   { baseWait: 5,  peakWeight: 1.6, shoulderWeight: 1.2, festivalSurge: 2.3, name: 'Puri Jagannath', capacity: 40000 },
  kedarnath:        { baseWait: 8,  peakWeight: 1.9, shoulderWeight: 1.4, festivalSurge: 2.6, name: 'Kedarnath', capacity: 15000 },
  badrinath:        { baseWait: 6,  peakWeight: 1.7, shoulderWeight: 1.3, festivalSurge: 2.2, name: 'Badrinath', capacity: 20000 },
  somnath:          { baseWait: 3,  peakWeight: 1.5, shoulderWeight: 1.1, festivalSurge: 1.9, name: 'Somnath', capacity: 25000 },
};

// ─── Facility Node Queue Pressure Simulation ───────────────────────────────
/**
 * Returns a simulated, time-aware queue pressure (0.0 to 1.0) for a node.
 * Uses the node ID as a hash seed for stable inter-session consistency,
 * then modulates by current hour to simulate real-world patterns.
 * @param {string} nodeId - The unique facility node ID
 * @returns {number} queuePressure - 0.0 (empty) to 1.0 (critically full)
 */
export const getNodeQueuePressure = (nodeId) => {
  // Deterministic hash per node for stable base pressure
  const hash = String(nodeId).split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  const basePressure = Math.abs(hash % 100) / 100.0;

  // Time-of-day multiplier: higher during peak hours (9-11 AM, 5-8 PM)
  const hour = new Date().getHours();
  let timeMultiplier = 0.6;
  if (hour >= 9 && hour <= 11) timeMultiplier = 1.0;       // Morning peak
  else if (hour >= 17 && hour <= 20) timeMultiplier = 0.9; // Evening peak
  else if (hour >= 12 && hour <= 14) timeMultiplier = 0.75; // Afternoon shoulder
  else if (hour >= 22 || hour <= 4) timeMultiplier = 0.25; // Night lull

  return Math.min(1.0, basePressure * timeMultiplier);
};

/**
 * Returns a human-readable wait estimate string for a node.
 * @param {string} nodeId
 * @returns {{ mins: number, label: string, label_wait: string, status: 'LOW'|'MODERATE'|'HIGH'|'CRITICAL' }}
 */
export const getNodeWaitEstimate = (nodeId) => {
  const pressure = getNodeQueuePressure(nodeId);
  const mins = Math.round(pressure * 45); // Max simulated wait: 45 minutes
  let status = 'LOW';
  if (pressure > 0.75) status = 'CRITICAL';
  else if (pressure > 0.5) status = 'HIGH';
  else if (pressure > 0.25) status = 'MODERATE';
  const label_wait = mins < 2 ? 'No Wait' : `~${mins} min`;
  return { mins, label: label_wait, label_wait, status };
};

// ─── Hourly Intensity Model ─────────────────────────────────────────────────
/**
 * Calculates crowd intensity for a given hour (0-23).
 * 0.0 = Empty, 1.0 = Critical Capacity
 */
export const calculateHourIntensity = (hour, dayOfWeek = new Date().getDay(), sector = 'tirupati', weatherFactor = 1.0, isFestival = false) => {
  const cfg = SECTOR_CONFIGS[sector] || SECTOR_CONFIGS.tirupati;

  // Base baseline: festivals are already crowded even at odd hours
  let intensity = isFestival ? 0.55 : 0.2;

  // Pre-dawn queue build-up (3-6 AM) — specific to major pilgrimage sites
  if (['tirupati', 'sabarimala', 'kedarnath', 'varanasi_kashi'].includes(sector)) {
    if (hour >= 3 && hour <= 6) {
      intensity += 0.25 * cfg.shoulderWeight;
    }
  }

  // Morning Peak (7 AM – 12 PM) — Gaussian around 10 AM
  if (hour >= 7 && hour <= 12) {
    const dist = Math.abs(hour - 10);
    intensity += (0.5 * Math.exp(-(dist * dist) / 4)) * cfg.peakWeight;
  }

  // Post-lunch shoulder (12 PM – 4 PM)
  if (hour >= 12 && hour <= 16) {
    intensity += 0.12 * cfg.shoulderWeight;
  }

  // Evening Peak (5 PM – 9 PM) — Gaussian around 7 PM
  if (hour >= 17 && hour <= 21) {
    const dist = Math.abs(hour - 19);
    intensity += (0.38 * Math.exp(-(dist * dist) / 3)) * cfg.peakWeight;
  }

  // Festival Surge Multiplier
  if (isFestival) {
    intensity *= cfg.festivalSurge * 0.75;
  }
  // Weekend Multiplier (Fri, Sat, Sun)
  else if (dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6) {
    intensity *= 1.4;
  }
  // Weekday shoulder (Mon–Thu are slightly quieter)
  else if (dayOfWeek >= 1 && dayOfWeek <= 4) {
    intensity *= 0.9;
  }

  // Meteorological Multiplier (rain reduces footfall)
  intensity *= weatherFactor;

  return Math.min(1.0, Math.max(0.0, intensity));
};

// ─── 24-Hour Forecast ──────────────────────────────────────────────────────
/**
 * Returns a 24-hour crowd intensity forecast starting from now.
 */
export const get24HourForecast = (sector = 'tirupati', weatherFactor = 1.0, isFestival = false) => {
  const now = new Date();
  const currentHour = now.getHours();
  const currentDay = now.getDay();

  const forecast = [];
  for (let i = 0; i < 24; i++) {
    const targetHour = (currentHour + i) % 24;
    const targetDay = (currentDay + (currentHour + i >= 24 ? 1 : 0)) % 7;
    const intensity = calculateHourIntensity(targetHour, targetDay, sector, weatherFactor, isFestival);
    forecast.push({
      hour: targetHour,
      intensity,
      displayHour: `${targetHour % 12 || 12}:00${targetHour >= 12 ? 'PM' : 'AM'}`,
      // Estimated pilgrim count from intensity
      estimatedPilgrims: Math.round(intensity * (SECTOR_CONFIGS[sector]?.capacity || 30000)),
    });
  }
  return forecast;
};

// ─── Optimal Visit Window ─────────────────────────────────────────────────
/**
 * Identifies the best 3-hour window with the lowest average intensity.
 * Returns time range, savings %, and pilgrim count estimate.
 */
export const getOptimalVisitWindow = (sector = 'tirupati') => {
  const forecast = get24HourForecast(sector);
  let bestAvg = 2.0;
  let bestIdx = 0;

  for (let i = 0; i < 20; i++) {
    const avg = (forecast[i].intensity + forecast[i + 1].intensity + forecast[i + 2].intensity) / 3;
    if (avg < bestAvg) {
      bestAvg = avg;
      bestIdx = i;
    }
  }

  const start = forecast[bestIdx];
  const end = forecast[bestIdx + 2];
  const peakIntensity = Math.max(...forecast.map(f => f.intensity));
  const savingPercent = Math.round(((peakIntensity - bestAvg) / peakIntensity) * 100);
  const cfg = SECTOR_CONFIGS[sector] || SECTOR_CONFIGS.tirupati;

  return {
    startTime: start.displayHour,
    endTime: end.displayHour,
    intensity: bestAvg,
    savingPercent: Math.max(10, savingPercent),
    estimatedPilgrims: Math.round(bestAvg * (cfg.capacity || 30000)),
    status: bestAvg < 0.3 ? 'OPTIMAL' : bestAvg < 0.55 ? 'MODERATE' : 'HEAVY',
  };
};

// ─── Wait Time Predictor ──────────────────────────────────────────────────
/**
 * Predicts absolute wait time in hours for darshan.
 * @param {number} hourOffset - How many hours from now
 * @param {number} currentGridHealth - 0–100 (100 = perfect)
 * @param {string} sector
 */
export const predictWaitTimeHours = (hourOffset = 0, currentGridHealth = 100, sector = 'tirupati') => {
  const forecast = get24HourForecast(sector);
  const data = forecast[Math.min(hourOffset, forecast.length - 1)];
  const cfg = SECTOR_CONFIGS[sector] || SECTOR_CONFIGS.tirupati;

  // Grid health degrades wait times non-linearly
  const healthMultiplier = 1 + Math.pow((100 - currentGridHealth) / 100, 1.5) * 2;

  const baseWait = cfg.baseWait * data.intensity * healthMultiplier;
  return Math.max(0.25, parseFloat(baseWait.toFixed(1)));
};

// ─── Smart Slot Recommender ──────────────────────────────────────────────
/**
 * Returns 2 optimal booking time slots for a given sector and date intensity.
 * Accounts for early morning and post-lunch lulls specific to each sector.
 * @param {string} sector
 * @param {number} dayIntensity - 0.0 to 1.0
 * @returns {{ slots: Array<{time: string, label: string, reason: string}>, isPeakDay: boolean }}
 */
export const getSmartBookingSlots = (sector = 'tirupati', dayIntensity = 0.5) => {
  const isPeakDay = dayIntensity > 0.8;
  if (isPeakDay) return { slots: [], isPeakDay: true };

  // Sector-specific lull windows based on historical patterns
  const SECTOR_SLOTS = {
    tirupati:          [{ time: '03:30 AM', label: 'Dawn Window', reason: 'First batch opens. Minimal queue.' }, { time: '02:00 PM', label: 'Afternoon Lull', reason: 'Post-lunch footfall drops ~40%.' }],
    vijayawada:        [{ time: '06:00 AM', label: 'Sunrise Window', reason: 'Early batch, calm atmosphere.' }, { time: '12:30 PM', label: 'Midday Window', reason: 'Low density after morning rush.' }],
    srisailam:         [{ time: '05:00 AM', label: 'Pre-Dawn Window', reason: 'Temple opens. Quiet entry.' }, { time: '01:30 PM', label: 'Post-Lunch Window', reason: 'Significant footfall drop.' }],
    sabarimala:        [{ time: '04:00 AM', label: 'First Light', reason: 'Queue opens. Very short wait.' }, { time: '11:00 AM', label: 'Mid-Morning', reason: 'Wave gaps between batches.' }],
    madurai_meenakshi: [{ time: '06:30 AM', label: 'Morning Pooja Window', reason: 'Right after Thiruvanandal.' }, { time: '12:00 PM', label: 'Noon Lull', reason: 'Mid-day closure followed by quiet re-entry.' }],
    varanasi_kashi:    [{ time: '04:30 AM', label: 'Mangala Aarti', reason: 'Spiritual peak with short queue.' }, { time: '01:00 PM', label: 'Afternoon Lull', reason: '40% less footfall than morning.' }],
    default:           [{ time: '06:00 AM', label: 'Morning Window', reason: 'Low queue density.' }, { time: '02:00 PM', label: 'Afternoon Window', reason: 'Mid-day lull period.' }],
  };

  const slots = (SECTOR_SLOTS[sector] || SECTOR_SLOTS.default);
  return { slots, isPeakDay: false };
};
