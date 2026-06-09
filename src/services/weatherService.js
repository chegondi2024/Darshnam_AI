// src/services/weatherService.js
/**
 * Simple weather fetch utility using OpenWeatherMap API.
 * NOTE: Replace `YOUR_API_KEY` with a valid OpenWeatherMap API key.
 */
export async function fetchWeather(query) {
  const apiKey = 'YOUR_API_KEY'; // TODO: set actual API key
  if (!apiKey || apiKey === 'YOUR_API_KEY') {
    console.warn('[WEATHER] No API key configured. Returning mock data.');
    return { description: 'Sunny', temperature: 25, location: query };
  }
  // Basic location extraction – use entire query as city name
  const city = encodeURIComponent(query.trim());
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const description = data.weather?.[0]?.description ?? 'unknown';
    const temperature = data.main?.temp ?? null;
    const location = data.name ?? query;
    return { description, temperature, location };
  } catch (e) {
    console.error('[WEATHER] Fetch error:', e);
    return null;
  }
}
