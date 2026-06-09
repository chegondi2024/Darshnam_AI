import { fetchAllSectorsData } from './liveDataService';
import { panchangamService } from './panchangamService';

// Local fallback router: returns structured responses for common intents
export const getLocalFallback = async (prompt) => {
  const text = (prompt || '').toLowerCase();
  try {
    const data = await fetchAllSectorsData();

    // Global summary
    if (text.includes('global') || text.includes('all temple') || text.includes('global report') || text.includes('show all')) {
      const readiness = data.overall_grid_readiness;
      return {
        explanation: `Om Namo Narayanaya. Local Fallback: Global Grid report available. Overall readiness: ${readiness}%. Use sector names for detailed queries.`,
        briefing: `Fallback Grid Summary — Readiness ${readiness}% — Data timestamp: ${data.timestamp}`,
        visual_data: { type: 'GRID_REPORT', sectors: Object.keys(data.sectors), readiness, sectorsData: data.sectors },
        map_commands: Object.keys(data.sectors).map(s => ({ id: `fly_${s}`, action: 'fly_to', label: `Fly to ${s}`, center: (data.sectors[s].center || [13.6833,79.3474]), zoom: 14 }))
      };
    }

    // Locker / PAC queries
    if (text.includes('locker') || text.includes('pac') || text.includes('lockers')) {
      const summaries = Object.entries(data.sectors).map(([s, st]) => {
        const pacs = (st.pac_lockers || []).slice(0,3).map(p => `${p.name || p.id || 'PAC'}:${p.percent ? Math.round(p.percent) + '%' : (p.status||'N/A')}`);
        const lockerSummary = pacs.length ? pacs.join(', ') : (st.accommodation?.lockers || 'N/A');
        return ` ${s.toUpperCase()}: ${lockerSummary}`;
      }).join(';');

      return {
        explanation: `Om Namo Narayanaya. Local Fallback: PAC/Locker snapshot:${summaries}`,
        briefing: 'Local PAC/Locker telemetry (approximate). Use sector name for details.',
        visual_data: { type: 'LOCKER_SUMMARY', sectors: data.sectors },
        map_commands: Object.keys(data.sectors).map(s => ({ id: `fly_lockers_${s}`, action: 'fly_to', label: `Show ${s} Lockers`, center: (data.sectors[s].center || [13.6833,79.3474]), zoom: 15 }))
      };
    }

    // Headcount / crowd queries
    if (text.includes('headcount') || text.includes('crowd') || text.includes('how many') || text.includes('estimate')) {
      const counts = Object.entries(data.sectors).map(([s, st]) => {
        const wait = st.darshan_metrics?.free_waiting?.value || st.darshan || '--';
        const occ = st.accommodation?.stay_occupancy || st.occupancy || '--';
        return `${s.toUpperCase()}: wait ${wait}, occupancy ${occ}`;
      }).join('; ');

      return {
        explanation: `Om Namo Narayanaya. Local Fallback: Estimated sector snapshots — ${counts}`,
        briefing: 'These are locally computed approximations from the telemetry synthesizer.',
        visual_data: { type: 'HEADCOUNT_ESTIMATE', sectors: data.sectors },
        map_commands: Object.keys(data.sectors).map(s => ({ id: `fly_headcount_${s}`, action: 'fly_to', label: `Headcount ${s}`, center: (data.sectors[s].center || [13.6833,79.3474]), zoom: 13 }))
      };
    }

    // Darshan / Wait time queries
    if (text.includes('darshan') || text.includes('wait') || text.includes('ticket')) {
      const lines = Object.entries(data.sectors).map(([s, st]) => {
        const wait = st.darshan_metrics?.free_waiting?.value || '--';
        return `${s.toUpperCase()}: ${wait}`;
      }).join('; ');
      return {
        explanation: `Om Namo Narayanaya. Local Fallback: Darshan wait times — ${lines}`,
        briefing: 'Local darshan wait snapshot.',
        visual_data: { type: 'DARSHAN_WAIT', sectors: data.sectors },
        map_commands: Object.keys(data.sectors).map(s => ({ id: `fly_darshan_${s}`, action: 'fly_to', label: `Darshan ${s}`, center: (data.sectors[s].center || [13.6833,79.3474]), zoom: 14 }))
    // Hub-Specific Knowledge Fallbacks
    if (text.includes('tirupati')) {
      return {
        explanation: `Om Namo Narayanaya. Local Intel: Tirupati Srivari Temple. Tickets: SED (Rs.300), SSD (Free Slot). Rule: Traditional dress mandatory. Electronic gadgets banned inside.`,
        briefing: 'Tirupati Local Knowledge Base Active.',
        map_commands: [{ action: 'set_view', center: [13.6833, 79.3474], zoom: 15, label: 'Tirupati Srivari Temple' }]
      };
    }

    if (text.includes('sabarimala')) {
      return {
        explanation: `Swamiye Saranam Ayyappa. Local Intel: Sabarimala Ayyappa Temple. Rule: 41-day Vrutham mandatory. Virtual Queue booking required. Black/Blue/Saffron dress only.`,
        briefing: 'Sabarimala Local Knowledge Base Active.',
        map_commands: [{ action: 'set_view', center: [9.4346, 77.0814], zoom: 15, label: 'Sabarimala Sannidhanam' }]
      };
    }

    if (text.includes('varanasi') || text.includes('kashi')) {
      return {
        explanation: `Har Har Mahadev. Local Intel: Kashi Vishwanath Temple. Sugam Darshan (Rs.300) available. No electronics allowed. Corridor provides easy access from Ganga ghats.`,
        briefing: 'Varanasi Local Knowledge Base Active.',
        map_commands: [{ action: 'set_view', center: [25.3109, 83.0107], zoom: 15, label: 'Kashi Vishwanath Temple' }]
      };
    }

    // Default fallback: return a friendly help/summary with Panchangam
    const p = panchangamService.getDailyTimings();
    return {
      explanation: `Om Namo Narayanaya. Local Fallback engaged. Today's Auspicious Power: ${p.auspicious}. Rahu Kalam: ${p.rahuKalam}. Ritual Suggestion: ${p.ritualSuggestion}. Please specify a sector (Tirupati, Varanasi, etc.) or ask for 'locker', 'headcount', or 'darshan wait' for immediate local data.`,
      briefing: 'Local fallback active — limited offline intelligence available.',
      visual_data: { type: 'FALLBACK_HELP', panchangam: p }
    };
  } catch (e) {
    return {
      explanation: `Om Namo Narayanaya. Local Fallback failed to compute telemetry. Please try again later.`,
      briefing: 'Fallback computation error',
      visual_data: { type: 'FALLBACK_ERROR' }
    };
  }
};

export default getLocalFallback;
