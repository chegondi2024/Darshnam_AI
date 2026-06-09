/**
 * PANCHANGAM SERVICE — Sacred Time Intelligence
 * Calculates auspicious and inauspicious timings client-side based on the current date.
 * Approximated for the South Indian region (Tirupati/Srisailam).
 */

const RAHU_KALAM_MAP = {
  0: [16.5, 18],   // Sunday
  1: [7.5, 9],    // Monday
  2: [15, 16.5],   // Tuesday
  3: [12, 13.5],   // Wednesday
  4: [13.5, 15],   // Thursday
  5: [10.5, 12],   // Friday
  6: [9, 10.5]     // Saturday
};

const YAMAGANDAM_MAP = {
  0: [12, 13.5],
  1: [10.5, 12],
  2: [9, 10.5],
  3: [7.5, 9],
  4: [6, 7.5],
  5: [15, 16.5],
  6: [13.5, 15]
};

class PanchangamService {
  /**
   * Get the auspicious and inauspicious timings for the current day.
   */
  getDailyTimings(date = new Date()) {
    const day = date.getDay();
    const sunrise = 6; // Standard sunrise approximation (6 AM)
    const sunset = 18;  // Standard sunset approximation (6 PM)
    const partDuration = (sunset - sunrise) / 8;

    const formatTime = (hour) => {
      const h = Math.floor(hour);
      const m = Math.round((hour - h) * 60);
      return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
    };

    const getWindow = (map) => {
      const [startPart, endPart] = map[day];
      // Note: The maps are usually based on 1.5h blocks starting from 6AM
      // But they are already normalized to 24h clock above (mostly)
      // Let's refine them to be relative to sunrise if sunrise != 6
      const startHour = sunrise + (startPart - 6); 
      const endHour = sunrise + (endPart - 6);
      return `${formatTime(startHour)} - ${formatTime(endHour)}`;
    };

    return {
      date: date.toDateString(),
      rahuKalam: getWindow(RAHU_KALAM_MAP),
      yamagandam: getWindow(YAMAGANDAM_MAP),
      auspicious: day === 1 || day === 4 || day === 5 ? 'High' : 'Moderate',
      ritualSuggestion: this.getRitualSuggestion(day)
    };
  }

  getRitualSuggestion(day) {
    const suggestions = {
      0: "Surya Namaskar and Aditya Hrudayam. Ideal for health vows.",
      1: "Shiva Abhishekam. Auspicious for mental peace and Srisailam visits.",
      2: "Hanuman Chalisa or Lalitha Sahasranamam. Ideal for overcoming obstacles.",
      3: "Vishnu Sahasranamam. Highly auspicious for Tirupati planning.",
      4: "Guru Puja or Dakshinamurthy Stotram. Ideal for knowledge and wisdom.",
      5: "Mahalakshmi Ashtakam. Auspicious for wealth and family prosperity.",
      6: "Shani Shanti Puja. Ideal for discipline and resolving karmic debts."
    };
    return suggestions[day] || "Dharma-aligned meditation.";
  }

  /**
   * Check if the current time is inside Rahu Kalam.
   */
  isRahuKalamNow() {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours() + now.getMinutes() / 60;
    const [start, end] = RAHU_KALAM_MAP[day];
    return hour >= start && hour <= end;
  }
}

export const panchangamService = new PanchangamService();
export default panchangamService;
