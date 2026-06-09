import axios from 'axios';
import { speakIndian } from './indianVoiceService.js';

const GROQ_API_KEY = import.meta.env?.VITE_GROQ_API_KEY || '';
const ELEVENLABS_API_KEY = import.meta.env?.VITE_ELEVENLABS_API_KEY || '';
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || '';

const getAudioExtension = (audioBlob) => {
  const type = (audioBlob && audioBlob.type) ? String(audioBlob.type).toLowerCase() : '';
  if (type.includes('webm')) return 'webm';
  if (type.includes('mp4') || type.includes('m4a') || type.includes('aac')) return 'm4a';
  if (type.includes('ogg')) return 'ogg';
  if (type.includes('wav')) return 'wav';
  if (type.includes('mp3')) return 'mp3';
  return 'wav';
};

const transcribeWithServer = async (audioBlob) => {
  const extension = getAudioExtension(audioBlob);
  const formData = new FormData();
  formData.append('audio', audioBlob, `audio.${extension}`);

  const response = await axios.post(`${API_BASE_URL}/api/stt/transcribe`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 45000,
  });

  if (!response.data || !response.data.transcript) {
    throw new Error('server_transcript_missing');
  }

  return { text: response.data.transcript, error: null, provider: 'server' };
};

const transcribeWithGroq = async (audioBlob) => {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY_MISSING');
  }

  const extension = getAudioExtension(audioBlob);
  const formData = new FormData();
  formData.append('file', audioBlob, `audio.${extension}`);
  formData.append('model', 'whisper-large-v3');

  const maxAttempts = 5;
  let attempt = 0;
  let lastErr = null;

  while (attempt < maxAttempts) {
    attempt += 1;
    try {
      const response = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', formData, {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });
      return { text: response.data.text, error: null, provider: 'groq' };
    } catch (err) {
      lastErr = err;
      console.warn(`[VOICE] Transcription attempt ${attempt} failed`, err && err.message ? err.message : err);
      await new Promise(r => setTimeout(r, 500 * Math.pow(2, attempt)));
    }
  }

  throw lastErr;
};

/**
 * Transcribe audio using the server Whisper endpoint first, then fall back to Groq.
 */
export const transcribeAudio = async (audioBlob) => {
  try {
    return await transcribeWithServer(audioBlob);
  } catch (serverErr) {
    console.warn('[VOICE] Server transcription failed, falling back to Groq:', serverErr && serverErr.message ? serverErr.message : serverErr);
  }

  try {
    return await transcribeWithGroq(audioBlob);
  } catch (error) {
    console.error('[VOICE] Whisper transcription failed:', error && error.message ? error.message : error);
    const status = error && error.response && error.response.status ? error.response.status : null;
    const statusText = error && error.response && error.response.statusText ? error.response.statusText : (error && error.message ? error.message : 'Transcription failed');
    const errCode = status ? `HTTP_${status}` : 'TRANSCRIPTION_FAILED';
    return { text: null, error: `${errCode}: ${statusText}` };
  }
};

/**
 * Synthesize speech using ElevenLabs (Premium AI Voice)
 * Falls back to Indian Voice Service when ElevenLabs is unavailable.
 */
export const synthesizeSpeech = async (text) => {
  if (!ELEVENLABS_API_KEY) {
    console.warn('[VOICE] ElevenLabs API Key missing, using Indian Voice Service fallback.');
    // Detect language and use appropriate Indian voice
    const { detectLang, speakIndian } = await import('./indianVoiceService');
    const lang = detectLang(text);
    speakIndian(text, { lang });
    return;
  }

  // Detect language; if not English, fallback to Indian voice for better localization
  const { detectLang, speakIndian } = await import('./indianVoiceService');
  const lang = detectLang(text);
  if (lang !== 'en-IN') {
    // Use Indian TTS for regional languages
    speakIndian(text, { lang });
    return;
  }

  try {
    const VOICE_ID = '21m00Tcm4lcv85XieP71'; // Example: Rachel voice
    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        },
      },
      {
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        responseType: 'blob',
        timeout: 15000,
      }
    );

    const audioUrl = URL.createObjectURL(response.data);
    const audio = new Audio(audioUrl);
    audio.play();
  } catch (error) {
    console.error('[VOICE] ElevenLabs Synthesis Failed:', error && error.message ? error.message : error);
    // Fallback — Indian Voice Service
    speakIndian(text);
  }
};

export const devotionalGreetings = {
  // English / Universal
  'om namo venkatesaya': 'Govinda Govinda 🙏 Welcome to Tirumala. How may I help you today?',
  'om namah shivaya': 'Har Har Mahadev 🙏 Om Namah Shivaya. How may I assist your pilgrimage?',
  'swamiye saranam ayyappa': 'Swamiye Saranam Ayyappa 🙏 Welcome to Sabarimala.',
  
  // Telugu (తెలుగు)
  'గోవిందా గోవిందా': 'గోవిందా గోవిందా! తిరుమల పుణ్యక్షేత్రానికి స్వాగతం. నేను మీకు ఎలా సహాయపడగలను?',
  'ఓం నమః శివాయ': 'హర హర మహాదేవ్! ఓం నమః శివాయ. మీ యాత్రకు నేను ఎలా తోడ్పడగలను?',
  
  // Hindi (हिंदी)
  'जय श्री राम': 'जय श्री राम! स्वागत है आपका। मैं आपकी कैसे सहायता कर सकता हूँ?',
  'हर हर महादेव': 'हर हर महादेव! काशी विश्वनाथ की कृपा आप पर बनी रहे।',
  'जय जगन्नाथ': 'जय जगन्नाथ! पुरी के पावन धाम में आपका स्वागत है।',

  // Tamil (தமிழ்)
  'ஓம் நமச்சிவாய': 'ஓம் நமச்சிவாய! உங்களின் புனிதப் பயணம் சிறக்க வாழ்த்துக்கள்.',
  'சுவாமியே சரணம் ஐயப்பா': 'சுவாமியே சரணம் ஐயப்பா! சபரிமலைக்கு உங்களை வரவேற்கிறோம்.',
  
  // Kannada (ಕನ್ನಡ)
  'ಓಂ ನಮಃ ಶಿವಾಯ': 'ಓಂ ನಮಃ ಶಿವಾಯ! ಪುಣ್ಯಕ್ಷೇತ್ರಕ್ಕೆ ಸುಸ್ವಾಗತ.',
  'ಜೈ ಜಗನ್ನಾಥ್': 'ಜೈ ಜಗನ್ನಾಥ್! ನಿಮ್ಮ ಪವಿತ್ರ ಪ್ರಯಾಣ ಶುಭವಾಗಲಿ.'
};

export const getDevotionalResponse = (text) => {
  const t = text.toLowerCase();
  for (const [chant, response] of Object.entries(devotionalGreetings)) {
    if (t.includes(chant)) return response;
  }
  return null;
};
