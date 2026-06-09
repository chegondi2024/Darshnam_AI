const { query } = require('./server/db');
(async () => {
  try {
    const tables = ['temples', 'hubs', 'facility_locations', 'darshan_types', 'crowd_data', 'facilities', 'routes'];
    for (const tbl of tables) {
      try {
        const { rows } = await query(`SELECT COUNT(*) FROM ${tbl}`);
        console.log(`${tbl} count:`, rows[0].count);
      } catch (err) {
        console.error(`Error counting ${tbl}:`, err.message);
      }
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
  process.exit(0);
})();
