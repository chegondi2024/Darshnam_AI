// Minimal Open Location Code (Plus Codes) decoder (based on Google's algorithm)
const CODE_ALPHABET = '23456789CFGHJMPQRVWX';
const ENCODING_BASE = 20;
const SEPARATOR = '+';
const SEPARATOR_POSITION = 8;
const PAIR_RESOLUTIONS = [20.0, 1.0, 0.05, 0.0025, 0.000125, 0.00000625];

function normalizeCode(code) {
  return code.trim().toUpperCase();
}

// Prefer using the official open-location-code library when available because
// it supports recovering short plus-codes relative to a reference location.
// Provide a safe wrapper `decodePlusBest(code, reference)` that returns an
// object { latitudeCenter, longitudeCenter } or null on failure.
export async function _tryLoadOlc() {
  try {
    // dynamic import; will fail if package not installed
    // eslint-disable-next-line no-undef
    const olc = await import('open-location-code');
    return olc;
  } catch (e) {
    return null;
  }
}

function internalDecodePlus(full) {
  const code = normalizeCode(full);
  const plusIndex = code.indexOf(SEPARATOR);
  if (plusIndex === -1) throw new Error('Invalid plus code (no +)');
  const codePart = code.replace(/\+/g, '');

  const pairs = Math.min(SEPARATOR_POSITION / 2, Math.floor(codePart.length / 2));
  let latVal = 0;
  let lngVal = 0;

  for (let i = 0; i < pairs; i++) {
    const idx = i * 2;
    const digit1 = CODE_ALPHABET.indexOf(codePart.charAt(idx));
    const digit2 = CODE_ALPHABET.indexOf(codePart.charAt(idx + 1));
    if (digit1 < 0 || digit2 < 0) break;
    latVal = latVal * ENCODING_BASE + digit1;
    lngVal = lngVal * ENCODING_BASE + digit2;
  }

  const baseRes = PAIR_RESOLUTIONS[Math.min(pairs, PAIR_RESOLUTIONS.length - 1)];
  const latCenterPairs = latVal * baseRes - 90 + (baseRes / 2);
  const lngCenterPairs = lngVal * baseRes - 180 + (baseRes / 2);

  let latCenterFinal = latCenterPairs;
  let lngCenterFinal = lngCenterPairs;

  const gridStart = pairs * 2;
  if (codePart.length > gridStart) {
    let gridRes = baseRes / 5.0;
    for (let i = gridStart; i < codePart.length; i++) {
      const ch = codePart.charAt(i);
      const idx = CODE_ALPHABET.indexOf(ch);
      if (idx < 0) break;
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      latCenterFinal += row * gridRes;
      lngCenterFinal += col * gridRes;
      gridRes /= 5.0;
    }
  }
  return { latitudeCenter: latCenterFinal, longitudeCenter: lngCenterFinal };
}

export async function decodePlusBest(code, reference = { latitude: 13.6833, longitude: 79.3474 }) {
  if (!code || typeof code !== 'string') return null;
  const normalized = normalizeCode(code);
  // If code looks like a full code (has a 8+ char code before '+') use internal decoder
  const plusIndex = normalized.indexOf(SEPARATOR);
  const leftLen = plusIndex >= 0 ? plusIndex : 0;

  // Try to use official library to handle short-codes
  const olc = await _tryLoadOlc();
  if (olc) {
    try {
      // If short code (no area) recover nearest full code
      if (leftLen < SEPARATOR_POSITION) {
        const recovered = olc.recoverNearest(normalized, reference.latitude, reference.longitude);
        const decoded = olc.decode(recovered);
        return { latitudeCenter: decoded.latitudeCenter, longitudeCenter: decoded.longitudeCenter };
      }
      const decoded = olc.decode(normalized);
      return { latitudeCenter: decoded.latitudeCenter, longitudeCenter: decoded.longitudeCenter };
    } catch (e) {
      // fallthrough to internal decode
    }
  }

  // If no library, only decode full codes; short codes cannot be reliably decoded
  try {
    if (leftLen < SEPARATOR_POSITION) {
      // can't recover short codes without reference algorithm; return null so callers fallback
      console && console.warn && console.warn('Short plus-code encountered but open-location-code not installed:', code);
      return null;
    }
    return internalDecodePlus(normalized);
  } catch (e) {
    return null;
  }
}

// Synchronous decode function (keeps previous callers working).
// Decodes only full plus-codes reliably. For short/relative codes (like "M9H3+623")
// this will return null and callers should provide a fallback or use the
// async `decodePlusBest`/run with `open-location-code` installed.
export function decodePlus(code) {
  try {
    if (!code || typeof code !== 'string') return null;
    const normalized = normalizeCode(code);
    const plusIndex = normalized.indexOf(SEPARATOR);
    const leftLen = plusIndex >= 0 ? plusIndex : 0;
    if (leftLen < SEPARATOR_POSITION) {
      // short codes cannot be recovered without the OLC recover algorithm
      console && console.warn && console.warn('Short plus-code used with sync decoder; consider installing open-location-code for recovery:', code);
      return null;
    }
    return internalDecodePlus(normalized);
  } catch (e) {
    return null;
  }
}
