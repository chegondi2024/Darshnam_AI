const ks = require('./server/knowledgeService');
const q = process.argv[2] || 'Dwaraka Tirumala';
(async ()=>{
  try{
    const resp = ks.getTempleResponses(q, ['en','hi','te']);
    console.log(JSON.stringify(resp, null, 2));
  }catch(e){console.error('ERR', e)}
})();
