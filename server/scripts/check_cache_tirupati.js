const db = require('../db');
(async ()=>{
  try{
    const res = await db.query("SELECT normalized_text, response, created_at FROM query_cache WHERE normalized_text = $1", ['tirupati']);
    console.log(JSON.stringify(res.rows, null, 2));
  }catch(e){ console.error(e.message); }
  process.exit(0);
})();
