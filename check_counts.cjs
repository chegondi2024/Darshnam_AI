const { query } = require('./server/db');
(async () => {
  try {
    const { rows } = await query('SELECT COUNT(*) FROM temples');
    console.log('Temples count:', rows[0].count);
    const { rows: hubRows } = await query('SELECT COUNT(*) FROM hubs');
    console.log('Hubs count:', hubRows[0].count);
    const { rows: facilityRows } = await query('SELECT COUNT(*) FROM facility_locations');
    console.log('Facility locations count:', facilityRows[0].count);
  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
})();
