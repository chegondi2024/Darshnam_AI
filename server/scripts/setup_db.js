const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  connectionString: process.env.DATABASE_URL || `postgres://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  ssl: false
});

async function setup() {
  try {
    await client.connect();
    console.log('Connected to DB...');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS temple_histories (
        id SERIAL PRIMARY KEY,
        hub_name TEXT NOT NULL,
        language TEXT NOT NULL,
        title TEXT,
        history TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(hub_name, language)
      );

      CREATE TABLE IF NOT EXISTS sacred_memories (
        id SERIAL PRIMARY KEY,
        user_name TEXT DEFAULT 'Pilgrim',
        hub_name TEXT,
        content TEXT,
        language TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS itineraries (
        id SERIAL PRIMARY KEY,
        hub_name TEXT,
        plan_data JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Table temple_histories created or already exists.');
  } catch (err) {
    console.error('Setup failed:', err);
  } finally {
    await client.end();
  }
}

setup();
