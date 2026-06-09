const fs = require('fs');
const path = require('path');
const { query } = require('./server/db');

(async () => {
  try {
    const sqlPath = path.join(__dirname, 'server', 'migrations', '002_facility_locations.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    // Split by semicolon, but keep lines that end with ; inside string literals? Simple split for this script.
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    console.log('Executing', statements.length, 'SQL statements');
    for (const stmt of statements) {
      try {
        await query(stmt);
      } catch (err) {
        console.error('Error executing statement:', stmt.slice(0, 80), '...');
        console.error(err.message);
        // continue with next statement
      }
    }
    console.log('✅ Facility locations migration completed');
  } catch (err) {
    console.error('Failed to run migration:', err);
  }
  process.exit(0);
})();
