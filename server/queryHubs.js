require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || '3366',
  database: (process.env.DB_NAME || 'Darshanam_AI').replace(/\s+/g, '_'),
});

(async () => {
  try {
    const res = await pool.query('SELECT * FROM hubs ORDER BY hub_id LIMIT 50;');
    console.log(JSON.stringify(res.rows, null, 2));
  } catch (err) {
    console.error('QUERY ERROR', err.message || err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
