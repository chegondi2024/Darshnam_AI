(async ()=>{
  try{
    const db=require('../db');
    await db.query(`CREATE TABLE IF NOT EXISTS live_status (
      id SERIAL PRIMARY KEY,
      sector VARCHAR(100) NOT NULL,
      payload JSONB NOT NULL,
      source VARCHAR(50),
      ttl_seconds INT DEFAULT 120,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`);
    console.log('created table');
    await db.query(`INSERT INTO live_status (sector, payload, source, ttl_seconds) VALUES ($1,$2,$3,$4)`, ['tirupati', {darshan_metrics:{free_waiting:{value:1,unit:'Hours'}}}, 'test', 300]);
    const r=await db.query('SELECT id, sector, payload, created_at FROM live_status ORDER BY created_at DESC LIMIT 5');
    console.log(JSON.stringify(r.rows,null,2));
    process.exit(0);
  }catch(e){ console.error(e && e.message); process.exit(1);} })();
