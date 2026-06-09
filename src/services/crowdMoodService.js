import axios from 'axios';

const MOOD_API_BASE = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') : '';

class CrowdMoodService {
  constructor() {
    this.client = axios.create({
      baseURL: MOOD_API_BASE,
      timeout: 15000,
    });
  }

  /**
   * Fetch the current crowd mood, safety scores, and incidents from the Unified Risk Engine.
   * By default, Crowd Mood map has data for multiple cities, we can filter or just use Tirupati's if needed.
   */
  async getCurrentMood(cityFilter = null) {
    try {
      // The API endpoint /api/mood/current returns zones, incidents, and KPIs
      const response = await this.client.get('/api/mood/current', {
        params: { city: cityFilter }
      });
      let data = response.data;
      
      if (cityFilter && cityFilter !== 'all') {
         data.zones = data.zones.filter(z => (z.city || '').toLowerCase() === cityFilter.toLowerCase());
      }
      
      return { success: true, data: data };
    } catch (error) {
      console.warn("[NEURAL LINK] CrowdMoodService fallback engaged. Risk Engine Offline.");
      
      // AUTONOMOUS SIMULATION (V13.1)
      // Generates realistic risk telemetry based on temporal dynamics
      const now = new Date();
      const hour = now.getHours();
      const isPeak = hour >= 8 && hour <= 21;
      
      const simulatedData = {
        zones: [
          { id: 'zone-1', zone: 'VQC Complex', city: 'tirupati', score: isPeak ? 88 : 95, density: isPeak ? 0.8 : 0.3, lat: 13.6850, lng: 79.3480, risk_level: 'NORMAL', status: 'STABLE' },
          { id: 'zone-2', zone: 'Main Temple Arcade', city: 'tirupati', score: 92, density: isPeak ? 0.9 : 0.4, lat: 13.6833, lng: 79.3474, risk_level: 'NORMAL', status: 'OPTIMAL' }
        ],
        incidents: [],
        state_kpis: {
          women_safety_index: isPeak ? 97 : 99,
          congestion_index: isPeak ? 65 : 20,
          grid_stability: 94
        }
      };

      return {
        success: true, // Mark as success to allow UI to render simulation
        data: simulatedData,
        isSimulated: true
      };
    }
  }
}

export const crowdMoodService = new CrowdMoodService();
