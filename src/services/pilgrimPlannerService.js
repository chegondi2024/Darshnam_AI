// AI Smart Itinerary Planner Service
import { fetchRoadRoute } from './routeService';

const MOCK_COORDS = {
  tirupati: {
    darshan: [13.6833, 79.3474],
    travel: [13.6833, 79.3474],
    rest: [13.6833, 79.3474]
  }
};

export const generateSmartItinerary = async (sector, groupDetails) => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 2500));

  const { adults, children, seniors, language, preferredPace, travelMode, stayType } = groupDetails;
  const total = adults + children + seniors;

  let baseDifficulty = 'Moderate';
  if (seniors > 0 || children > 0) baseDifficulty = 'Easy / Accessibility Focused';
  if (preferredPace === 'Fast') baseDifficulty = 'Fast / Athletic';

  const currentTime = new Date();
  
  // Helper to format time relative to current
  const formatTime = (addHours) => {
    const t = new Date(currentTime.getTime() + addHours * 60 * 60 * 1000);
    return t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  // 1. Fetch Dynamic Templates
  let hubTemplates;
  try {
    const base = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
    const tRes = await fetch(`${base}/api/itinerary/templates/${sector}`);
    hubTemplates = await tRes.json();
  } catch (e) {
    hubTemplates = { default: [] };
  }

  // 2. Fetch Live Grid Telemetry
  let liveTelemetry;
  try {
    const base = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';
    const lRes = await fetch(`${base}/api/live/${sector}`);
    liveTelemetry = await lRes.json();
  } catch (e) {
    liveTelemetry = { darshan_metrics: { free_waiting: { value: 4 } } };
  }

  const waitTime = liveTelemetry?.darshan_metrics?.free_waiting?.value || 4;
  const weather = liveTelemetry?.weather?.condition || 'CLEAR';

  // 3. Dynamic Strategy Resolver
  const itinerarySteps = [];
  const steps = hubTemplates.default || [];
  let aiNoteStr = `This itinerary was dynamically generated for your ${total}-person group in ${sector.toUpperCase()}.`;

  steps.forEach(step => {
    let shouldAdd = true;
    if (step.condition) {
       try {
         // Simple condition check
         if (step.condition.includes('seniors') && seniors === 0) shouldAdd = false;
         if (step.condition.includes('kids') && children === 0) shouldAdd = false;
       } catch(e) {}
    }

    if (shouldAdd && (weather === 'RAIN' || weather === 'STORM')) {
       if (step.id === 'trek' && step.weather_alert) shouldAdd = false;
    }

    if (shouldAdd) {
      let stepHours = step.base_hours;
      if (step.type === 'darshan') stepHours = Math.max(step.base_hours, waitTime);
      
      let stepDesc = step.desc;
      if (weather !== 'CLEAR' && step.weather_alert) {
         stepDesc = `⚠️ WEATHER ADVISORY: ${step.weather_alert}. ${step.desc}`;
      }

      const waitLabel = step.type === 'darshan' ? `Wait: ${waitTime}h` : 'No Wait';
      const statusLabel = stepHours > 4 ? 'Busy' : 'Available';

      itinerarySteps.push({
        time: formatTime(itinerarySteps.length * 1.5),
        title: step.title,
        desc: stepDesc,
        quick_tip: step.type === 'darshan' ? 'Keep your ID proof ready.' : 'Hydration is key.',
        live_status: `${waitLabel} • ${statusLabel}`,
        type: step.type,
        cost: step.cost || 0,
        icon: step.type === 'travel' ? 'map' : step.type === 'darshan' ? 'sun' : 'clock',
        coords: step.coords || MOCK_COORDS[sector]?.[step.type] || [13.6833, 79.3474]
      });
    }
  });

  // Add accommodation step for overnight stay
  if (stayType === 'Overnight Stay') {
    itinerarySteps.push({
      time: formatTime(itinerarySteps.length * 1.5),
      title: 'Overnight Stay',
      desc: 'Rest and refresh at allocated accommodation.',
      quick_tip: 'Carry a light jacket.',
      live_status: 'No Wait • Available',
      type: 'rest',
      cost: 0,
      icon: 'coffee',
      coords: MOCK_COORDS[sector]?.rest || [13.6833, 79.3474]
    });
  }

  // Calculate Route Geometry if we have enough points
  const points = itinerarySteps.filter(s => s.coords).map(s => s.coords);
  let routeGeometry = null;
  if (points.length >= 2) {
    routeGeometry = await fetchRoadRoute(points);
  }

  return {
    id: `MISSION-${Math.floor(Math.random() * 10000)}`,
    sector: sector.toUpperCase(),
    difficulty: baseDifficulty,
    estimatedDuration: itinerarySteps.length > 3 ? '6.5 Hours' : '3.5 Hours',
    groupSize: total,
    totalEstimatedCost: `₹${itinerarySteps.reduce((acc, s) => acc + (s.cost || 0), 0) * total}`,
    language: language || 'English',
    timeline: itinerarySteps,
    aiNote: aiNoteStr,
    route: routeGeometry
  };
};
