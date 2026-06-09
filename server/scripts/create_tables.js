const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;

const client = new Client({ connectionString });

async function createTables() {
  await client.connect();
  console.log('Connected to PostgreSQL!');

  await client.query(`
    CREATE TABLE IF NOT EXISTS community_posts (
      id           SERIAL PRIMARY KEY,
      user_name    VARCHAR(100) NOT NULL DEFAULT 'Pilgrim',
      sector       VARCHAR(100) DEFAULT 'global',
      content      TEXT NOT NULL,
      aura         VARCHAR(50) DEFAULT 'Update',
      likes        INTEGER DEFAULT 0,
      created_at   TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log('✅ community_posts table ready');

  await client.query(`
    CREATE TABLE IF NOT EXISTS vision_logs (
      id             SERIAL PRIMARY KEY,
      sector         VARCHAR(100),
      pilgrim_count  INTEGER,
      logged_at      TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log('✅ vision_logs table ready');

  const { rows } = await client.query('SELECT COUNT(*) FROM community_posts');
  if (parseInt(rows[0].count) === 0) {
    await client.query(`
      INSERT INTO community_posts (user_name, sector, content, aura)
      VALUES 
        ('Pilgrim_108', 'tirupati', 'Darshan queue at PAC-3 is moving fast today! Took only 45 mins.', 'Update'),
        ('Sadhak_Ravi', 'tirupati', 'Beautiful sunrise at the hill — highly recommend the morning trek.', 'Experience'),
        ('Devotee_Priya', 'tirupati', 'What is the current wait time for Special Entry Darshan?', 'Question')
    `);
    console.log('✅ Seeded sample posts');
  }

  await client.end();
  console.log('\n🏛️  All tables are ready. Restart your server!');
}

createTables().catch(e => {
  console.error('❌ Error:', e.message);
  process.exit(1);
});
