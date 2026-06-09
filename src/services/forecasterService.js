// Predictive Crowd Forecaster Service
// Generates a 30-day predictive model of crowd density, taking into account
// weekends, holidays, and sector-specific festivals.

export const generate30DayForecast = async (sector) => {
  // Simulate AI data crunching delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const forecast = [];
  const today = new Date();
  
  const festivals = {
    tirupati: { 12: 'Srivari Brahmotsavam', 25: 'Vaikunta Ekadasi', 5: 'Weekend Rush' },
    sabarimala: { 14: 'Makaravilakku', 1: 'Mandala Pooja', 20: 'High Pilgrimage Day' },
    vijayawada: { 10: 'Dasara Mahotsavam', 11: 'Bhavani Deeksha Viramana' },
    srisailam: { 15: 'Maha Shivaratri', 16: 'Ugadi Peak' },
    simhachalam: { 20: 'Chandanotsavam', 21: 'Giri Pradakshina' },
    annavaram: { 8: 'Kalyanotsavam', 28: 'Pournami Rush' }
  };

  const currentFestivals = festivals[sector.toLowerCase()] || festivals['tirupati'];

  for (let i = 0; i < 30; i++) {
    const d = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
    const dayOfWeek = d.getDay();
    const dateNum = d.getDate();
    
    let baseIntensity = 0.3 + (Math.random() * 0.2); // 0.3 - 0.5 (Base Weekday)
    let reason = "Standard Footfall. Optimal for peaceful darshan.";
    let type = "low"; // low, medium, high, extreme

    // Weekends are crowded
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      baseIntensity += 0.3;
      reason = "Weekend surge expected. Higher wait times.";
      type = "high";
    }

    // Mondays are usually busy after weekends
    if (dayOfWeek === 1) {
      baseIntensity += 0.15;
      reason = "Monday residual weekend crowd.";
      type = "medium";
    }

    // Festivals are extreme
    let festivalName = null;
    if (currentFestivals[dateNum]) {
      baseIntensity = 0.95;
      festivalName = currentFestivals[dateNum];
      reason = `Massive Grid Pressure due to ${festivalName}. Avoid unless strictly planned.`;
      type = "extreme";
    }

    // Clamp intensity
    baseIntensity = Math.min(1.0, Math.max(0.1, baseIntensity));

    // Determine final type string based on intensity if not already extreme
    if (type !== 'extreme') {
      if (baseIntensity < 0.4) type = 'low';
      else if (baseIntensity < 0.65) type = 'medium';
      else type = 'high';
    }

    forecast.push({
      date: d,
      dateString: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      intensity: baseIntensity,
      type: type,
      reason: reason,
      festival: festivalName,
      estimatedWaitTime: Math.round(baseIntensity * 20) + " Hours"
    });
  }

  return {
    sector: sector.toUpperCase(),
    generatedAt: new Date().toISOString(),
    days: forecast,
    recommendation: "Target dates marked in Green (Low Intensity) for the fastest queue navigation."
  };
};
