const fs = require('fs');
const path = 'd:/MY DATA/Projects/Working/Tirupati_AI/src/components/AiChatbot.jsx';
const s = fs.readFileSync(path, 'utf8');
let par = 0, curly = 0, brack = 0;
let inSingle = false, inDouble = false, inBack = false, escape = false;
const lines = s.split('\n');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    const ch = line[j];
    if (escape) { escape = false; continue; }
    if (inSingle) { if (ch === '\\') escape = true; else if (ch === "'") inSingle = false; continue; }
    if (inDouble) { if (ch === '\\') escape = true; else if (ch === '"') inDouble = false; continue; }
    if (inBack) { if (ch === '\\') escape = true; else if (ch === '`') inBack = false; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '`') { inBack = true; continue; }
    if (ch === '(') par++; else if (ch === ')') { par--; if (par < 0) console.log('Paren negative at', i+1, j+1); }
    else if (ch === '{') curly++; else if (ch === '}') { curly--; if (curly < 0) console.log('Curly negative at', i+1, j+1); }
    else if (ch === '[') brack++; else if (ch === ']') { brack--; if (brack < 0) console.log('Brack negative at', i+1, j+1); }
  }
}
console.log('Done counts -> par', par, 'curly', curly, 'brack', brack, 'inBack', inBack, 'inSingle', inSingle, 'inDouble', inDouble);
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('MapPin')) console.log('MapPin at line', i+1);
}
