/**
 * ─── DARSHNAM AI — INDIAN VOICE SERVICE (V2.0) ────────────────────────────
 * Centralised TTS engine that always uses authentic Indian voices:
 *   • English  → en-IN female (Google, Microsoft Priya, Raveena, Heera…)
 *   • Telugu   → te-IN female (Google తెలుగు, Microsoft Heera, Padma…)
 *   • Hindi    → hi-IN female (Google हिंदी, Microsoft Kalpana, Priya…)
 *
 * Import anywhere:
 *   import { speakIndian, initIndianVoices, stopSpeech } from '../services/indianVoiceService';
 * ────────────────────────────────────────────────────────────────────────────
 */

const voices = {
  'en-IN': null,
  'te-IN': null,
  'hi-IN': null,
};

let _loaded = false;

// ─── Voice Priority Lists ─────────────────────────────────────────────────
const PRIORITY = {
  'en-IN': [
    // Google Chrome voices
    v => v.name === 'Google English India',
    v => v.lang === 'en-IN' && v.name.toLowerCase().includes('google'),
    // Microsoft voices
    v => v.name.includes('Priya') && v.lang.startsWith('en'),
    v => v.name.includes('Raveena') && v.lang.startsWith('en'),
    v => v.name.includes('Heera') && v.lang.startsWith('en'),
    // Fallback: any en-IN female
    v => v.lang === 'en-IN' && v.name.toLowerCase().includes('female'),
    v => v.lang === 'en-IN',
    v => v.lang.startsWith('en-IN'),
  ],
  'te-IN': [
    v => v.name === 'Google తెలుగు',
    v => v.lang === 'te-IN' && v.name.toLowerCase().includes('google'),
    v => v.name.toLowerCase().includes('padma'),
    v => v.name.toLowerCase().includes('heera') && v.lang === 'te-IN',
    v => v.lang === 'te-IN' && v.name.toLowerCase().includes('female'),
    v => v.lang === 'te-IN',
    v => v.lang === 'te',
    v => v.name.toLowerCase().includes('telugu'),
  ],
  'hi-IN': [
    v => v.name === 'Google हिन्दी',
    v => v.lang === 'hi-IN' && v.name.toLowerCase().includes('google'),
    v => v.name.toLowerCase().includes('kalpana'),
    v => v.name.toLowerCase().includes('priya') && v.lang === 'hi-IN',
    v => v.name.toLowerCase().includes('hemant'),
    v => v.lang === 'hi-IN' && v.name.toLowerCase().includes('female'),
    v => v.lang === 'hi-IN',
    v => v.lang === 'hi',
    v => v.name.toLowerCase().includes('hindi'),
  ],
};

/**
 * Detect and cache the best available Indian voice for each locale.
 * Call this once (e.g., on app mount or after speechSynthesis voices load).
 */
export function initIndianVoices() {
  if (!window.speechSynthesis) return;

  const all = window.speechSynthesis.getVoices();
  if (!all || all.length === 0) return;

  for (const [locale, priorities] of Object.entries(PRIORITY)) {
    for (const matcher of priorities) {
      const found = all.find(matcher);
      if (found) {
        voices[locale] = found;
        break;
      }
    }
    console.debug(
      `[INDIAN VOICE] ${locale}: ${voices[locale] ? voices[locale].name : 'browser default (no match found)'}`
    );
  }
  _loaded = true;
}

/**
 * Detect the language of the text:
 *   - Telugu Unicode block  → 'te-IN'
 *   - Devanagari (Hindi)    → 'hi-IN'
 *   - Default               → 'en-IN'
 */
export function detectLang(text = '') {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';  // Telugu
  if (/[\u0900-\u097F]/.test(text)) return 'hi-IN';  // Hindi / Devanagari
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';  // Tamil
  return 'en-IN';
}

/** Stop any ongoing speech. */
export function stopSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

/**
 * Speak text using the best Indian voice for the detected or given language.
 *
 * @param {string} text       - Text to speak
 * @param {object} [options]
 * @param {string} [options.lang]     - Force locale: 'en-IN' | 'te-IN' | 'hi-IN'
 * @param {number} [options.rate]     - Speech rate (default by lang)
 * @param {number} [options.pitch]    - Pitch (default by lang)
 * @param {number} [options.volume]   - Volume 0-1 (default 1)
 * @param {Function} [options.onEnd]  - Callback when speech ends
 * @param {Function} [options.onError]- Callback on error
 */
export function speakIndian(text, options = {}) {
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;

  // Ensure voices are initialised before speaking
  if (!_loaded) initIndianVoices();

  window.speechSynthesis.cancel();

  const cleanText = text
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\([^)]+\)/g, '')
    .replace(/[#*_~`>]/g, '')   // strip markdown symbols
    .trim();

  const locale = options.lang || detectLang(cleanText);

  // Per-locale natural presets
  const PRESETS = {
    'te-IN': { rate: 0.82, pitch: 1.15 }, // Slow + female-ish for soulful Telugu
    'hi-IN': { rate: 0.88, pitch: 1.10 }, // Moderate for Hindi narration
    'en-IN': { rate: 0.92, pitch: 1.05 }, // Natural Indian English
  };

  const preset = PRESETS[locale] || PRESETS['en-IN'];
  const utterance = new SpeechSynthesisUtterance(cleanText);

  utterance.lang   = locale;
  utterance.voice  = voices[locale] || null;  // null = browser picks based on lang
  utterance.rate   = options.rate   ?? preset.rate;
  utterance.pitch  = options.pitch  ?? preset.pitch;
  utterance.volume = options.volume ?? 1.0;

  if (typeof options.onEnd   === 'function') utterance.onend   = options.onEnd;
  if (typeof options.onError === 'function') utterance.onerror = options.onError;

  window.speechSynthesis.speak(utterance);
}

/**
 * Convenience: Speak in Indian English regardless of text script.
 */
export function speakEnglishIndian(text, options = {}) {
  speakIndian(text, { ...options, lang: 'en-IN' });
}

/**
 * Convenience: Speak in Indian Telugu (female, slow) for Sthala Purana.
 */
export function speakTeluguFemale(text, options = {}) {
  speakIndian(text, { ...options, lang: 'te-IN' });
}

/**
 * Convenience: Speak in Indian Hindi for devotional content.
 */
export function speakHindiFemale(text, options = {}) {
  speakIndian(text, { ...options, lang: 'hi-IN' });
}

/**
 * Check if a specific voice locale is supported and loaded.
 * @param {string} locale - The voice locale like 'te-IN' or 'hi-IN'
 * @returns {boolean} - True if an authentic Indian voice is available
 */
export function isVoiceAvailable(locale) {
  if (!_loaded) initIndianVoices();
  return !!voices[locale];
}

