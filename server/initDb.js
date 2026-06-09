const { query } = require('./db');

const init = async () => {
  console.log('🚀 Initiating Sacred Grid Database Schema...');

  try {
    // 1. Create History Table
    await query(`
      CREATE TABLE IF NOT EXISTS history (
        id SERIAL PRIMARY KEY,
        temple VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        status VARCHAR(50) NOT NULL,
        aura VARCHAR(50) NOT NULL
      );
    `);
    console.log('✅ History Table Verified');

    // 2. Create Tickets Table
    await query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id VARCHAR(100) PRIMARY KEY,
        temple VARCHAR(255) NOT NULL,
        type VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        time VARCHAR(50) NOT NULL
      );
    `);
    console.log('✅ Tickets Table Verified');

    // 3. Create Vision Logs Table (V7.0)
    await query(`
      CREATE TABLE IF NOT EXISTS vision_logs (
        id SERIAL PRIMARY KEY,
        sector VARCHAR(100) NOT NULL,
        pilgrim_count INTEGER NOT NULL,
        log_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Vision Logs Table Verified');
    // 4. Create Chat History Table (V19.0 Persistence)
    await query(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) DEFAULT 'anonymous',
        role VARCHAR(20) NOT NULL,
        content TEXT NOT NULL,
        meta JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Chat History Table Verified');

    // 3. Optional Seeding
    // 4. Create Temples and related tables
    await query(`
      CREATE TABLE IF NOT EXISTS temples (
        temple_id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        deity VARCHAR(255),
        description TEXT,
        state VARCHAR(100),
        district VARCHAR(100),
        city VARCHAR(100),
        latitude DECIMAL(10,8),
        longitude DECIMAL(11,8),
        temple_type VARCHAR(50),
        trust VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Temples Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS darshan_types (
        darshan_id SERIAL PRIMARY KEY,
        temple_id INT REFERENCES temples(temple_id),
        darshan_name VARCHAR(100),
        price DECIMAL(10,2),
        booking_required BOOLEAN,
        start_time TIME,
        end_time TIME
      );
    `);
    console.log('✅ Darshan Types Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS crowd_data (
        crowd_id SERIAL PRIMARY KEY,
        temple_id INT REFERENCES temples(temple_id),
        visit_date DATE,
        crowd_level VARCHAR(20),
        estimated_wait_time INT,
        source VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Crowd Data Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS facilities (
        facility_id SERIAL PRIMARY KEY,
        temple_id INT REFERENCES temples(temple_id),
        lockers BOOLEAN,
        accommodation BOOLEAN,
        food BOOLEAN,
        parking BOOLEAN,
        restroom BOOLEAN
      );
    `);
    console.log('✅ Facilities Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS routes (
        route_id SERIAL PRIMARY KEY,
        temple_id INT REFERENCES temples(temple_id),
        nearest_airport VARCHAR(255),
        nearest_railway VARCHAR(255),
        bus_access BOOLEAN,
        walking_path BOOLEAN,
        distance_km DECIMAL(5,2)
      );
    `);
    console.log('✅ Routes Table Verified');

    // 5. Hubs table (6 hubs)
    await query(`
      CREATE TABLE IF NOT EXISTS hubs (
        hub_id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        sector VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Hubs Table Verified');

    // Live status table: stores pushed or scraped live telemetry per sector
    await query(`
      CREATE TABLE IF NOT EXISTS live_status (
        id SERIAL PRIMARY KEY,
        sector VARCHAR(100) NOT NULL,
        payload JSONB NOT NULL,
        source VARCHAR(50),
        ttl_seconds INT DEFAULT 120,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Live Status Table Verified');

    // AI Spiritual Features Tables
    await query(`
      CREATE TABLE IF NOT EXISTS temple_histories (
        id SERIAL PRIMARY KEY,
        hub_name VARCHAR(255) NOT NULL,
        language VARCHAR(50) DEFAULT 'English',
        title VARCHAR(500),
        history TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(hub_name, language)
      );
    `);
    console.log('✅ Temple Histories Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS bhog_data (
        id SERIAL PRIMARY KEY,
        hub_name VARCHAR(255) NOT NULL,
        language VARCHAR(50) DEFAULT 'English',
        main_prasadam VARCHAR(255),
        history TEXT,
        offerings JSONB,
        sacred_tip TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(hub_name, language)
      );
    `);
    console.log('✅ Bhog Data Table Verified');

    await query(`
      CREATE TABLE IF NOT EXISTS spiritual_features (
        id SERIAL PRIMARY KEY,
        feature_name VARCHAR(100) NOT NULL,
        hub_name VARCHAR(255) NOT NULL,
        feature_data JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(feature_name, hub_name)
      );
    `);
    console.log('✅ Spiritual Features Table Verified');

    // 6. Optional Seeding for temples and hubs
    const { rows: templeCountRows } = await query('SELECT count(*) FROM temples');
    if (parseInt(templeCountRows[0].count) === 0) {
      console.log('🌱 Seeding temples and hubs sample data...');
      await query(`
        INSERT INTO temples (name, deity, state, city, latitude, longitude, temple_type, trust)
        VALUES
        ('Tirupati Balaji Temple', 'Lord Venkateswara', 'Andhra Pradesh', 'Tirupati', 13.68330000, 79.34700000, 'hill', 'TTD'),
        ('Sabarimala Temple', 'Lord Ayyappa', 'Kerala', 'Pathanamthitta', 9.43260000, 77.09100000, 'forest', 'Travancore Devaswom Board'),
        ('Kashi Vishwanath Temple', 'Lord Shiva', 'Uttar Pradesh', 'Varanasi', 25.31090000, 83.01070000, 'city', 'Government'),
        ('Meenakshi Amman Temple', 'Goddess Meenakshi', 'Tamil Nadu', 'Madurai', 9.91950000, 78.11930000, 'city', 'HRCE'),
        ('Jagannath Temple', 'Lord Jagannath', 'Odisha', 'Puri', 19.80490000, 85.81790000, 'city', 'SJTA'),
        ('Kedarnath Temple', 'Lord Shiva', 'Uttarakhand', 'Rudraprayag', 30.73520000, 79.06690000, 'hill', 'BKTC'),
        ('Badrinath Temple', 'Lord Vishnu', 'Uttarakhand', 'Chamoli', 30.74330000, 79.49380000, 'hill', 'BKTC'),
        ('Somnath Temple', 'Lord Shiva', 'Gujarat', 'Prabhas Patan', 20.88800000, 70.40100000, 'coastal', 'Shree Somnath Trust');
      `);

      await query(`
        INSERT INTO hubs (name, sector, description) VALUES
        ('Tirupati Hub','tirupati','Primary hub for Tirupati sector'),
        ('Vijayawada Hub','vijayawada','Primary hub for Vijayawada sector'),
        ('Srisailam Hub','srisailam','Primary hub for Srisailam sector'),
        ('Simhachalam Hub','simhachalam','Primary hub for Simhachalam sector'),
        ('Annavaram Hub','annavaram','Primary hub for Annavaram sector'),
        ('Sabarimala Hub','sabarimala','Primary hub for Sabarimala sector'),
        ('Madurai Hub','madurai_meenakshi','Primary hub for Madurai sector'),
        ('Varanasi Hub','varanasi_kashi','Primary hub for Varanasi sector'),
        ('Puri Hub','puri_jagannath','Primary hub for Puri sector'),
        ('Kedarnath Hub','kedarnath','Primary hub for Kedarnath sector'),
        ('Badrinath Hub','badrinath','Primary hub for Badrinath sector'),
        ('Somnath Hub','somnath','Primary hub for Somnath sector');
      `);

      console.log('✅ Temples and Hubs Sample Data Seeded');
const fs = require('fs');
const path = require('path');
const facilitySql = fs.readFileSync(path.join(__dirname, 'migrations', '002_facility_locations.sql'), 'utf8');
await query(facilitySql);
console.log('✅ Facility Locations Seeded');
    }

    console.log('🏛️ Darshanam AI Database is MISSION READY');
    process.exit(0);
  } catch (err) {
    console.error('❌ Database Initialization Failed:', err);
    process.exit(1);
  }
};

init();
