const ks = require('./server/knowledgeService');
const q = process.argv[2] || 'Dwaraka Tirumala';
const t = ks.getTempleInfo(q);
console.log('FOUND:', JSON.stringify(t, null, 2));
const coords = t.coordinates || t.coords || t.location || (t.lat && t.lng ? [t.lat,t.lng] : null);
console.log('DERIVED COORDS:', coords);
