const db = require('./db');
(async ()=>{
  try{
    const res = await db.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname='public' ORDER BY tablename;");
    console.log('public tables:', JSON.stringify(res.rows, null, 2));
    process.exit(0);
  }catch(e){
    console.error('DB ERROR', e.message || e);
    process.exit(1);
  }
})();
