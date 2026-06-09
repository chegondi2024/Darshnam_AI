const ks = require('./server/knowledgeService');
const a = process.argv[2] || 'Dwaraka Tirumala';
const b = process.argv[3] || 'Tirupati';
const r = ks.compareTemples(a, b);
console.log(JSON.stringify(r, null, 2));
