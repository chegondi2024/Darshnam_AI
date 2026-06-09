let reminders = [];

export function getReminders() {
  return reminders;
}

export function addReminder(text) {
  reminders.push(text);
}

/**
 * Voice Command Utility Module
 * Centralises parsing and routing of recognised speech text.
 * Used by VoiceController to map spoken phrases to actions and generate
 * appropriate TTS responses.
 */
import { getDevotionalResponse } from './services/voiceService.js';
import { fetchWeather } from './services/weatherService.js';
import { detectLang, speakIndian } from './services/indianVoiceService.js';

/**
 * Detect intent and extract any relevant parameters from the raw transcript.
 * Returns an object { intent, payload, spoken }
 */
export function parseVoiceInput(spoken) {
  // Remove leading Siri invocation phrases (e.g., "Hey Siri,", "Siri:")
  const cleaned = spoken.replace(/^\s*(hey\s+)?siri[:,]?\s*/i, '').trim();
  const t = cleaned.toLowerCase();
  // Use cleaned version for further processing

  // Grid status
  if (/grid status|what.*(status|happening|wait time)|how.*crowd|darshan.*wait|tell me.*grid|current status/i.test(t)) {
    return { intent: 'GRID_STATUS', spoken };
  }
  // Open passport
  if (/passport|my profile|my history|my visits|show.*passport|open passport|pilgrimage.*record/i.test(t)) {
    return { intent: 'OPEN_PASSPORT', spoken };
  }
  // Play sacred audio
  if (/play.*suprabhatam|play.*chant|play.*prayer|play.*music|play.*bhajan|play.*stotram|play.*lalitha|start.*audio|sacred.*audio|vinipinchu|suprabhatam.*vinipi/i.test(t) || /\bsuprabhatam\b|\bsuprabhatham\b|\bsuprabhaatam\b|\bsuprabhat\b/i.test(t) || /వినిపించు|సుప్రభాతం|భజన|స్తోత్రం|కీర్తన|పాడు|ప్లే|ఆడియో/.test(spoken)) {
    return { intent: 'PLAY_SACRED_AUDIO', spoken };
  }
  // Date request (English)
  if (/date|today['’]?s date|what(?:'s| is) the date/i.test(t)) {
    return { intent: 'GET_DATE', spoken };
  }

  // Weather request with city extraction (e.g., "weather in Paris")
  if (/weather|forecast|temperature|rain|sunny|cloudy|climate/i.test(t)) {
    // Extract city name using multiple patterns: "weather in Paris", "weather for Paris", or "weather Paris"
    let city = '';
    const cityMatch = spoken.match(/(?:in|for)\s+([a-zA-Z\s]+)$/i) || spoken.match(/weather\s+([a-zA-Z\s]+)$/i);
    if (cityMatch) city = cityMatch[1].trim();
    return { intent: 'WEATHER', spoken, payload: city };
  }

  // Open a specific web page (URL) or named site
  if (/open\s+(https?:\/\/\S+|[a-zA-Z0-9.-]+(?:\.[a-zA-Z]{2,})?)/i.test(spoken)) {
    const urlMatch = spoken.match(/open\s+(https?:\/\/\S+|[a-zA-Z0-9.-]+(?:\.[a-zA-Z]{2,})?)/i);
    let url = urlMatch ? urlMatch[1] : '';
    // Shortcut mappings for common sites
    const shortcuts = {
      'youtube': 'https://www.youtube.com',
      'google': 'https://www.google.com',
      'github': 'https://github.com',
      'stackoverflow': 'https://stackoverflow.com'
    };
    const lower = url.toLowerCase();
    if (shortcuts[lower]) {
      url = shortcuts[lower];
    } else if (url && !url.startsWith('http')) {
      url = `https://${url}`;
    }
    return { intent: 'OPEN_URL', spoken, payload: url };
  }

  // Darshan related intents
  if (/find (?:nearest )?temple|where (?:is|are) (?:the )?temple|nearest temple/i.test(t)) {
    const match = cleaned.match(/(?:find|where(?: is| are)?)(?: the)?\s*(.*)/i);
    const query = match && match[1] ? match[1].trim() : '';
    return { intent: 'FIND_TEMPLE', spoken, payload: query };
  }
  if (/darshan schedule|darshan timings|when is darshan|darshan time/i.test(t)) {
    return { intent: 'DARSHAN_SCHEDULE', spoken };
  }
  if (/how to (?:perform|do) darshan|darshan instructions|darshan info|what to bring for darshan/i.test(t)) {
    return { intent: 'DARSHAN_INFO', spoken };
  }
  // Music controls remain unchanged
  if (/play\s+music|start\s+music/i.test(t)) {
    return { intent: 'PLAY_MUSIC', spoken };
  }
  if (/pause\s+music|stop\s+music/i.test(t)) {
    return { intent: 'PAUSE_MUSIC', spoken };
  }
  if (/set\s+volume\s+(\d{1,3})%?/i.test(t)) {
    const volMatch = spoken.match(/set\s+volume\s+(\d{1,3})%?/i);
    const level = volMatch ? parseInt(volMatch[1], 10) : 50;
    return { intent: 'SET_VOLUME', spoken, payload: level };
  }

  // Additional music controls
  if (/stop\s+music|stop\s+playback/i.test(t)) {
    return { intent: 'STOP_MUSIC', spoken };
  }
  if (/next\s+(song|track|music)/i.test(t)) {
    return { intent: 'NEXT_TRACK', spoken };
  }
  if (/previous\s+(song|track|music)/i.test(t)) {
    return { intent: 'PREVIOUS_TRACK', spoken };
  }
  if (/increase\s+volume|volume\s+up/i.test(t)) {
    return { intent: 'VOLUME_UP', spoken };
  }
  if (/decrease\s+volume|volume\s+down/i.test(t)) {
    return { intent: 'VOLUME_DOWN', spoken };
  }

  // Weather request (fallback for non‑city queries)
  if (/weather|temperature|forecast|rain|sunny|cloudy|climate/i.test(t)) {
    return { intent: 'WEATHER', spoken };
  }
  // Reminder request
  if (/remind me to|set a reminder|reminder/i.test(t)) {
    const reminder = t.replace(/remind me to|set a reminder|reminder/i, '').trim();
    return { intent: 'SET_REMINDER', spoken, payload: reminder };
  }
  // Tamil greeting
  if (/[\u0B80-\u0BFF]/.test(spoken) && /வணக்கம்|ஹலோ|வணக்கம்/i.test(spoken)) {
    return { intent: 'GREETING_TAMIL', spoken };
  }
  // Malayalam greeting (നമസ്കാരം, ഹലോ)
  if (/[\u0D00-\u0D7F]/.test(spoken) && /നമസ്കാരം|ഹലോ|നമസ്?തേ/i.test(spoken)) {
    return { intent: 'GREETING_MALAYALAM', spoken };
  }
  // Malayalam weather request (വാതാവരണം|മഴ|താപനില)
  if (/[\u0D00-\u0D7F]/.test(spoken) && /(വാതാവരണം|വാതാവരണ|(മഴ|മഞ്ഞു|വെള്ളം)|താപനില|പൂജ്യം)/i.test(spoken)) {
    return { intent: 'WEATHER', spoken };
  }
  // Devotional video request
  if (/play.*video|watch.*video|show.*video|devotional.*video/i.test(t)) {
    return { intent: 'PLAY_DEVOTIONAL_VIDEO', spoken };
  }
  if (/favorite hymn|my favorite hymn|show favorite hymn/i.test(t)) {
    return { intent: 'FAVORITE_HYMN', spoken };
  }
  if (/joke|make me laugh|tell a joke/i.test(t)) {
    return { intent: 'JOKE', spoken };
  }
  if (/good morning|good afternoon|good evening/i.test(t)) {
    return { intent: 'CUSTOM_GREETING', spoken };
  }
  if (/list reminders|reminders list|reminder सूची|reminders दिखाओ/i.test(t)) {
    return { intent: 'LIST_REMINDERS', spoken };
  }
  if (/weather|temperature|forecast|rain|sunny|cloudy|climate/i.test(t)) {
    return { intent: 'WEATHER', spoken };
  }
  if (/^yes$/i.test(t)) {
    return { intent: 'CONFIRM', spoken };
  }
  if (/emergency|sos|help me|medical|ambulance|i need help/i.test(t)) {
    return { intent: 'EMERGENCY', spoken };
  }
  // Devotional chants
  const devotionalMsg = getDevotionalResponse(t);
  if (devotionalMsg) {
    return { intent: 'DEVOTIONAL', spoken, payload: devotionalMsg };
  }
  // Navigation / hub focus
  if (/route to|navigate to|go to|take (?:me )?to|show (?:me )?route to|open|hub|focus on|view/i.test(t)) {
    return { intent: 'NAVIGATION', spoken };
  }
  // Default fallback to AI query
  return { intent: 'QUERY_AI', spoken };
}

/**
 * Route the parsed command to the appropriate action.
 * Returns a promise that resolves when the response (speech) has been handled.
 */
export async function routeCommand({ intent, spoken, payload }, onCommand) {
  // Helper to speak using dynamic language detection via Indian voice service
  const speak = async (msg) => {
    const lang = detectLang(msg);
    speakIndian(msg, { lang });
  };

  switch (intent) {
    case 'GRID_STATUS': {
      const narrative = 'Sacred grid is online. All mission hubs reporting optimal readiness.';
      await speak(narrative);
      onCommand && onCommand({ type: 'QUERY_AI', query: spoken });
      break;
    }
    case 'OPEN_PASSPORT': {
      const msg = 'Opening your sacred mission passport. Your pilgrimage chronicles await.';
      await speak(msg);
      onCommand && onCommand({ type: 'OPEN_PASSPORT' });
      break;
    }
    case 'PLAY_SACRED_AUDIO': {
      const hubName = /tirupati|venkat|venkateswara|suprabhatam|suprabhatham|సుప్రభాతం/i.test(spoken)
        ? 'Venkateswara Suprabhatam'
        : /vijayawada|lalitha|లలిత|లలితా/i.test(spoken)
        ? 'Lalitha Sahasranamam'
        : 'Sacred Stotram';
      const msg = `Initiating ${hubName} for your pilgrimage.`;
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:play-audio', { detail: { hubName } }));
      }
      break;
    }
    case 'EMERGENCY': {
      const msg = 'Emergency protocol activated. Please remain calm. Alerting nearest support team.';
      await speak(msg);
      onCommand && onCommand({ type: 'EMERGENCY_ALERT', query: spoken });
      break;
    }
    case 'DEVOTIONAL': {
      await speak(payload);
      onCommand && onCommand({ type: 'QUERY_AI', query: spoken });
      break;
    }
    case 'NAVIGATION': {
      const msg = 'Optimising grid focus. Accessing hub intelligence.';
      await speak(msg);
      onCommand && onCommand({ type: 'QUERY_AI', query: spoken });
      break;
    }
    case 'GET_TIME': {
      const now = new Date();
      const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const msg = `The current time is ${timeString}.`;
      await speak(msg);
      onCommand && onCommand({ type: 'TIME_RESPONSE', query: spoken });
      break;
    }
    case 'GET_DATE': {
      const now = new Date();
      const dateString = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      const msg = `Today's date is ${dateString}.`;
      await speak(msg);
      onCommand && onCommand({ type: 'DATE_RESPONSE', query: spoken });
      break;
    }
    case 'SET_REMINDER': {
      // payload contains reminder text
      const reminderText = payload || 'your reminder';
      addReminder(reminderText);
      const msg = `Reminder set: ${reminderText}.`;
      await speak(msg);
      onCommand && onCommand({ type: 'SET_REMINDER', reminder: reminderText });
      break;
    }
    case 'SHOW_SCHEDULE': {
      const msg = 'Here is your schedule for today: 9 AM meditation, 12 PM lunch, 6 PM evening aarti.';
      await speak(msg);
      onCommand && onCommand({ type: 'SHOW_SCHEDULE' });
      break;
    }
    case 'LIST_REMINDERS': {
      const list = reminders.length ? reminders.join(', ') : 'You have no reminders.';
      const msg = `Your reminders are: ${list}`;
      await speak(msg);
      onCommand && onCommand({ type: 'LIST_REMINDERS', reminders });
      break;
    }
    case 'GREETING_MALAYALAM': {
      const msg = 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ സഹായത്തിന് തയ്യാറാണ്.';
      await speak(msg);
      // No further command needed.
      break;
    }
    case 'WEATHER': {
      const location = payload || '';
      const locationMsg = location ? `for ${location}` : '';
      const msg = `Fetching weather information ${locationMsg}.`;
      await speak(msg);
      try {
        const data = await fetchWeather(location);
        if (data) {
          const description = data.weather?.[0]?.description || 'weather data';
          const temp = data.main?.temp ? `${data.main.temp}°C` : '';
          await speak(`Current weather ${locationMsg}: ${description}, ${temp}.`);
        } else {
          await speak('Sorry, I could not retrieve the weather information right now.');
        }
      } catch (e) {
        await speak('An error occurred while fetching the weather.');
      }
      onCommand && onCommand({ type: 'WEATHER_QUERY', query: spoken, location });
      break;
    }


    case 'PLAY_MUSIC': {
      const msg = 'Playing music.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:play-audio', { detail: { hubName: 'Music' } }));
      }
      onCommand && onCommand({ type: 'PLAY_MUSIC' });
      break;
    }
    case 'PAUSE_MUSIC': {
      const msg = 'Pausing music.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:pause-audio'));
      }
      onCommand && onCommand({ type: 'PAUSE_MUSIC' });
      break;
    }
    case 'STOP_MUSIC': {
      const msg = 'Stopping music.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:stop-audio'));
      }
      onCommand && onCommand({ type: 'STOP_MUSIC' });
      break;
    }
    case 'SET_VOLUME': {
      const level = payload;
      const msg = `Setting volume to ${level} percent.`;
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:set-volume', { detail: { level } }));
      }
      onCommand && onCommand({ type: 'SET_VOLUME', level });
      break;
    }
    case 'NEXT_TRACK': {
      const msg = 'Skipping to the next track.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:next-track'));
      }
      onCommand && onCommand({ type: 'NEXT_TRACK' });
      break;
    }
    case 'PREVIOUS_TRACK': {
      const msg = 'Going back to the previous track.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:previous-track'));
      }
      onCommand && onCommand({ type: 'PREVIOUS_TRACK' });
      break;
    }
    case 'VOLUME_UP': {
      const msg = 'Increasing volume.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:volume-up'));
      }
      onCommand && onCommand({ type: 'VOLUME_UP' });
      break;
    }
    case 'VOLUME_DOWN': {
      const msg = 'Decreasing volume.';
      await speak(msg);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('darshan:volume-down'));
      }
      onCommand && onCommand({ type: 'VOLUME_DOWN' });
      break;
    }

    case 'JOKE': {
      const jokes = [
        'Why did the developer go broke? Because they used up all their cache.',
        'I told my computer I needed a break, and it said "Ctrl+Alt+Delete".',
        'Why do programmers prefer dark mode? Because light attracts bugs.',
        'Debugging is like being the detective in a crime movie where you are also the murderer.',
        'A SQL query walks into a bar, walks up to two tables and asks…'
      ];
      const joke = jokes[Math.floor(Math.random() * jokes.length)];
      await speak(joke);
      onCommand && onCommand({ type: 'JOKE', joke });
      break;
    }
    case 'CONFIRM': {
      const msg = 'Okay, proceeding.';
      await speak(msg);
      // No further command needed; could be used to confirm prior prompts.
      break;
    }
    case 'CUSTOM_GREETING': {
      const msg = 'Good morning! How can I help you today.';
      await speak(msg);
      break;
    }
    default:
      await speak('I did not understand that command. Please try again.');
      break;
  }
}

/**
 * Convenience wrapper used by UI components.
 * Takes raw transcript text, parses it, routes it, and returns a promise.
 */
export async function handleVoiceCommand(spoken, onCommand) {
  const parsed = parseVoiceInput(spoken);
  await routeCommand(parsed, onCommand);
}

export default { parseVoiceInput, routeCommand, handleVoiceCommand };
