(async ()=>{
  try{
    const db = require('../db');
    await db.query("DELETE FROM query_cache WHERE normalized_text = $1", ['tirupati']);
    console.log('deleted tirupati cache');
    process.exit(0);
  }catch(e){ console.error('failed', e && e.message); process.exit(1); }
})();