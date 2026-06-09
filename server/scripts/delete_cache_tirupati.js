const db = require('../db');
(async ()=>{
  try{
    await db.query('DELETE FROM query_cache WHERE normalized_text = $1', ['tirupati']);
    console.log('deleted tirupati cache');
  }catch(e){ console.error('delete failed', e.message); }
  process.exit(0);
})();
