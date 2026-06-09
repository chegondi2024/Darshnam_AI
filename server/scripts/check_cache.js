(async ()=>{
  try{
    const db=require('../db');
    const res=await db.query("SELECT normalized_text, source, hit_count FROM query_cache WHERE normalized_text ILIKE '%tirupati%' LIMIT 50");
    console.log(JSON.stringify(res.rows,null,2));
    process.exit(0);
  }catch(e){
    console.error(e);
    process.exit(1);
  }
})();
