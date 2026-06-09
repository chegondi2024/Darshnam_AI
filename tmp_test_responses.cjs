const ks = require('./server/knowledgeService');
const q = process.argv[2] || 'Dwaraka Tirumala';
const langs = (process.argv[3] || 'en,hi,te').split(',');
const r = ks.getTempleResponses(q, langs);
console.log(JSON.stringify(r, null, 2));
