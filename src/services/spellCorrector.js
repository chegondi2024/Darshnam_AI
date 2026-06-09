import { tirupatiNodes } from '../data/tirupatiNodes';

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// SIMPLIFIED INDIAN PHONETIC ENCODER (V1.0)
function getPhoneticCode(word) {
  if (!word) return "";
  let code = word.toUpperCase().trim();
  
  // Rule-based mappings for Indian English variations
  const mappings = [
    [/TH/g, 'T'],         // Thirupathi -> Tirupati
    [/PH/g, 'F'],         // Phalguna -> Falguna
    [/V/g, 'W'],          // Varaha -> Waraha (common mix)
    [/W/g, 'V'],          // (Inverse of above)
    [/EE/g, 'I'],         // Sree -> Sri
    [/OO/g, 'U'],         // Poo -> Pu
    [/BH/g, 'B'],         // Bharat -> Barat
    [/DH/g, 'D'],         // Dharma -> Darma
    [/GH/g, 'G'],         // Ghat -> Gat
    [/JH/g, 'J'],         // Jhar -> Jar
    [/KH/g, 'K'],         // Khan -> Kan
    [/SH/g, 'S'],         // Shanti -> Santi
    [/CH/g, 'C'],         // Chandra -> Candra
    [/SCH/g, 'S'],        // School -> Sool (not common here but safe)
    [/Y/g, 'I'],          // Ayya -> Aia
    [/^H/g, ''],          // Halahala -> Alahala (leading H often dropped)
  ];

  mappings.forEach(([regex, replacement]) => {
    code = code.replace(regex, replacement);
  });

  // Remove vowels except for the first character (classic Soundex-like)
  const first = code[0];
  const tail = code.slice(1).replace(/[AEIOU]/g, '');
  
  return (first + tail).slice(0, 5); // Return a 5-char code
}

const vocabulary = (() => {
  const map = new Map();
  try {
    const nodes = tirupatiNodes || [];
    for (const n of nodes) {
      if (n.name) {
        const name = n.name.toLowerCase();
        map.set(name, { id: n.id, code: getPhoneticCode(name) });
      }
      if (n.id) {
        const id = String(n.id).toLowerCase();
        map.set(id, { id: n.id, code: getPhoneticCode(id) });
      }
    }
  } catch (e) {
    // ignore
  }
  return map;
})();

export function correctNearest(query) {
  if (!query) return { original: query, corrected: query, match: null };
  const q = query.toLowerCase().trim();
  if (!q) return { original: query, corrected: query, match: null };

  // 1. Check exact match first
  if (vocabulary.has(q)) {
    return { original: query, corrected: q, match: vocabulary.get(q).id, score: 0 };
  }

  // 2. Check phonetic match
  const qPhonetic = getPhoneticCode(q);
  for (const [name, data] of vocabulary.entries()) {
    if (data.code === qPhonetic) {
      return { original: query, corrected: name, match: data.id, score: 0.1, phonetic: true };
    }
  }

  // 3. Fallback to Levenshtein
  let best = null;
  let bestScore = Infinity;
  for (const name of vocabulary.keys()) {
    const d = levenshtein(q, name);
    const norm = d / Math.max(q.length, name.length);
    if (norm < bestScore) {
      bestScore = norm;
      best = name;
    }
  }

  // only accept corrections that are reasonably close
  if (best && bestScore <= 0.4) {
    return { original: query, corrected: best, match: vocabulary.get(best).id, score: bestScore };
  }
  return { original: query, corrected: query, match: null, score: bestScore };
}

export default { correctNearest };
