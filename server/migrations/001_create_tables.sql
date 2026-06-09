-- Migration: 001_create_tables.sql
-- Creates temple-related schema and seeds sample data for pgAdmin/psql

-- Temples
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
    temple_type VARCHAR(50), -- hill, river, city
    trust VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Darshan types (Free, VIP, Seva...)
CREATE TABLE IF NOT EXISTS darshan_types (
    darshan_id SERIAL PRIMARY KEY,
    temple_id INT REFERENCES temples(temple_id),
    darshan_name VARCHAR(100), -- Free, VIP, Seva
    price DECIMAL(10,2),
    booking_required BOOLEAN,
    start_time TIME,
    end_time TIME
);

-- Crowd observations (MOST IMPORTANT)
CREATE TABLE IF NOT EXISTS crowd_data (
    crowd_id SERIAL PRIMARY KEY,
    temple_id INT REFERENCES temples(temple_id),
    visit_date DATE,
    crowd_level VARCHAR(20), -- LOW, MEDIUM, HIGH
    estimated_wait_time INT, -- in minutes
    source VARCHAR(50), -- user, system, admin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Facilities
CREATE TABLE IF NOT EXISTS facilities (
    facility_id SERIAL PRIMARY KEY,
    temple_id INT REFERENCES temples(temple_id),
    lockers BOOLEAN,
    accommodation BOOLEAN,
    food BOOLEAN,
    parking BOOLEAN,
    restroom BOOLEAN
);

-- Routes and access
CREATE TABLE IF NOT EXISTS routes (
    route_id SERIAL PRIMARY KEY,
    temple_id INT REFERENCES temples(temple_id),
    nearest_airport VARCHAR(255),
    nearest_railway VARCHAR(255),
    bus_access BOOLEAN,
    walking_path BOOLEAN,
    distance_km DECIMAL(5,2)
);

-- Hubs table (6 hubs)
CREATE TABLE IF NOT EXISTS hubs (
    hub_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sector VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample inserts
INSERT INTO temples (name, deity, state, city, latitude, longitude, temple_type, trust)
VALUES ('Tirupati Balaji Temple', 'Lord Venkateswara', 'Andhra Pradesh', 'Tirupati', 13.68330000, 79.34700000, 'hill', 'TTD')
ON CONFLICT DO NOTHING;

INSERT INTO temples (name, deity, state, city, latitude, longitude, temple_type, trust)
VALUES ('Sabarimala Temple', 'Lord Ayyappa', 'Kerala', 'Pathanamthitta', 9.43260000, 77.09100000, 'forest', 'Travancore Devaswom Board')
ON CONFLICT DO NOTHING;

INSERT INTO temples (name, deity, state, city, latitude, longitude, temple_type, trust)
VALUES ('Kashi Vishwanath Temple', 'Lord Shiva', 'Uttar Pradesh', 'Varanasi', 25.31090000, 83.01070000, 'city', 'Government')
ON CONFLICT DO NOTHING;

INSERT INTO hubs (name, sector, description) VALUES
('Tirupati Hub','tirupati','Primary hub for Tirupati sector'),
('Vijayawada Hub','vijayawada','Primary hub for Vijayawada sector'),
('Srisailam Hub','srisailam','Primary hub for Srisailam sector'),
('Simhachalam Hub','simhachalam','Primary hub for Simhachalam sector'),
('Annavaram Hub','annavaram','Primary hub for Annavaram sector'),
('Sabarimala Hub','sabarimala','Primary hub for Sabarimala sector')
ON CONFLICT DO NOTHING;

-- Example darshan_types entry
INSERT INTO darshan_types (temple_id, darshan_name, price, booking_required, start_time, end_time)
SELECT temple_id, 'Free', 0.00, false, '00:00:00', '23:59:59' FROM temples WHERE name ILIKE 'Tirupati Balaji Temple' LIMIT 1
ON CONFLICT DO NOTHING;

-- Example facilities entry
INSERT INTO facilities (temple_id, lockers, accommodation, food, parking, restroom)
SELECT temple_id, true, true, true, true, true FROM temples WHERE name ILIKE 'Tirupati Balaji Temple' LIMIT 1
ON CONFLICT DO NOTHING;

-- Example route entry
INSERT INTO routes (temple_id, nearest_airport, nearest_railway, bus_access, walking_path, distance_km)
SELECT temple_id, 'Tirupati Airport', 'Tirupati Junction', true, true, 0.50 FROM temples WHERE name ILIKE 'Tirupati Balaji Temple' LIMIT 1
ON CONFLICT DO NOTHING;

-- Usage: open this file in pgAdmin and run, or run via psql:
-- psql -h <host> -U <user> -d <db> -f server/migrations/001_create_tables.sql
