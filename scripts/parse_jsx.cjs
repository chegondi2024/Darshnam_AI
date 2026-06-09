const fs = require('fs');
const parser = require('@babel/parser');
const code = fs.readFileSync('d:/MY DATA/Projects/Working/Tirupati_AI/src/components/AiChatbot.jsx','utf8');
try {
  parser.parse(code, {sourceType: 'module', plugins: ['jsx','classProperties','optionalChaining','nullishCoalescingOperator']});
  console.log('Parsed OK');
} catch (e) {
  console.error('Parse error:', e.message);
  if (e.loc) console.error('At', e.loc.line, e.loc.column);
  process.exit(1);
}
