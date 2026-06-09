const fs = require('fs');
const path = require('path');
const text = 'tirupati';
const tkRaw = fs.readFileSync(path.join(__dirname, '..', 'data', 'templeKnowledge.json'), 'utf8');
const tkJson = JSON.parse(tkRaw);
let entries = Array.isArray(tkJson) ? tkJson : (tkJson.templeKnowledge || []);
const HUB_TOKENS = ['tirupati','tirumala','vijayawada','sabarimala','srisailam','madurai','varanasi','kashi','puri','badrinath','kedarnath','somnath','annavaram'];
let explicitHubCheck = null;
for (const tk of HUB_TOKENS) { if (text.includes(tk)) { explicitHubCheck = tk; break; } }
console.log('explicitHubCheck=', explicitHubCheck);
if (explicitHubCheck) {
   const filtered = entries.filter(e => {
      const id = String(e.id || '').toLowerCase();
      const name = String(e.name || '').toLowerCase();
      const aliases = (e.aliases || []).map(a=>String(a||'').toLowerCase());
      return id.includes(explicitHubCheck) || name.includes(explicitHubCheck) || aliases.some(a=>a.includes(explicitHubCheck));
   });
   if (filtered.length > 0) entries = filtered;
}
function levenshtein(a, b) {
   if (!a || !b) return Math.max(a ? a.length : 0, b ? b.length : 0);
   const m = a.length, n = b.length;
   const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
   for (let i = 0; i <= m; i++) dp[i][0] = i;
   for (let j = 0; j <= n; j++) dp[0][j] = j;
   for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
         const cost = a[i-1] === b[j-1] ? 0 : 1;
         dp[i][j] = Math.min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + cost);
      }
   }
   return dp[m][n];
}
const scored = entries.map(e => {
   const name = (e.name || '').toLowerCase();
   const id = (e.id || '').toLowerCase();
   const aliases = (e.aliases || []).map(a => String(a||'').toLowerCase()).filter(Boolean);
   let score = 0;
   if (name && text.includes(name)) score += 300;
   if (id && text.includes(id)) score += 150;
   for (const a of aliases) if (text.includes(a)) score += 120;
   if (explicitHubCheck && (id.includes(explicitHubCheck) || name.includes(explicitHubCheck) || aliases.some(a=>a.includes(explicitHubCheck)))) score += 200;
   const nameTokens = name.split(/\W+/).filter(Boolean);
   for (const tkn of nameTokens) if (tkn.length > 2 && text.includes(tkn)) score += 8;
   const maxLen = Math.max(name.length, text.length) || 1;
   const dist = levenshtein(name, text);
   const sim = Math.max(0, 1 - (dist / maxLen));
   score += Math.round(sim * 100);
   return { id: e.id, name: e.name, score };
}).filter(s=>s.score>0).sort((a,b)=>b.score-a.score);
console.log('top scored:', scored.slice(0,10));
process.exit(0);
