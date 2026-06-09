-- Migration: 002_facility_locations.sql
-- Creates the facility_locations table for storing real, coordinate-based facility data
-- per sacred hub and category (prasadam, lodging, cloakroom, toilet, helpdesk)

CREATE TABLE IF NOT EXISTS facility_locations (
    id SERIAL PRIMARY KEY,
    hub_id VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    distance_label VARCHAR(150),
    status VARCHAR(100),
    status_color VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_facility_hub_category ON facility_locations(hub_id, category);

-- ==========================
-- TIRUPATI - PRASADAM
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('tirupati','prasadam','Matrusri Tarigonda Vengamamba Annaprasadam Complex',13.68450000,79.34680000,'120m from main temple','Open • Free meal','text-emerald-500 bg-emerald-50'),
('tirupati','prasadam','Srivari Free Laddu Counter',13.68300000,79.34820000,'50m from exit gate','Crowded • 45m wait','text-amber-500 bg-amber-50'),
('tirupati','prasadam','PAC 2 Annaprasadam Hall',13.62910000,79.41680000,'Inside Vishnu Nivasam','Open','text-emerald-500 bg-emerald-50'),
('tirupati','prasadam','VQC Food Counters',13.68250000,79.34500000,'Inside VQC-1 & 2','Queue only','text-blue-500 bg-blue-50'),
('tirupati','prasadam','Rambagicha Canteen',13.68000000,79.35000000,'300m from main temple','Open','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- ==========================
-- TIRUPATI - LODGING (PAC 1-5)
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('tirupati','lodging','Srinivasam Pilgrim Center (PAC-1)',13.62950000,79.42650000,'Near Railway Station','Dormitories Free','text-emerald-500 bg-emerald-50'),
('tirupati','lodging','Vishnu Nivasam (PAC-2)',13.62910000,79.41680000,'Opposite Bus Stand','80% Booked','text-amber-500 bg-amber-50'),
('tirupati','lodging','Madhavam Pilgrim Center (PAC-3)',13.63000000,79.42000000,'Near APSRTC Garage','Available','text-emerald-500 bg-emerald-50'),
('tirupati','lodging','Sri Padmavathi Nilayam (PAC-4)',13.63200000,79.41500000,'Near Tiruchanoor Road','Full','text-red-500 bg-rose-50'),
('tirupati','lodging','Govindaraja Swamy Choultry (PAC-5)',13.63500000,79.42200000,'Near Railway Station Back','Maintenance','text-slate-500 bg-slate-100')
ON CONFLICT DO NOTHING;

-- ==========================
-- TIRUPATI - CLOAKROOM
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('tirupati','cloakroom','Alipiri Footpath Luggage Counter',13.65050000,79.40100000,'Trek Starting Point','Available','text-emerald-500 bg-emerald-50'),
('tirupati','cloakroom','Srivari Temple Lockers Block B',13.68280000,79.34680000,'Next to Queue Complex','Full','text-red-500 bg-rose-50'),
('tirupati','cloakroom','Rambagicha Bus Stand Lockers',13.68000000,79.35000000,'Near RTC Bus Stand','Available','text-emerald-500 bg-emerald-50'),
('tirupati','cloakroom','Srinivasam (PAC-1) Cloak Room',13.62950000,79.42650000,'Ground Floor','Crowded','text-amber-500 bg-amber-50'),
('tirupati','cloakroom','VQC-1 Mobile Collection Center',13.68250000,79.34500000,'Entry of VQC','Very Busy','text-amber-500 bg-amber-50')
ON CONFLICT DO NOTHING;

-- ==========================
-- TIRUPATI - TOILET
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('tirupati','toilet','Alipiri Restroom Block',13.65020000,79.40050000,'Trek Starting Point','Clean','text-emerald-500 bg-emerald-50'),
('tirupati','toilet','Queue Complex Sanitation Block',13.68310000,79.34720000,'Inside Queue Complex','Available','text-emerald-500 bg-emerald-50'),
('tirupati','toilet','VQC-2 Comfort Lounge',13.68270000,79.34550000,'Near VQC-2 entry','Clean','text-emerald-500 bg-emerald-50'),
('tirupati','toilet','PAC-1 Public Restrooms',13.62960000,79.42640000,'Ground Floor Srinivasam','Available','text-emerald-500 bg-emerald-50'),
('tirupati','toilet','Rambagicha Sanitation Hub',13.68050000,79.34980000,'Near Bus Stand','Moderate wait','text-amber-500 bg-amber-50')
ON CONFLICT DO NOTHING;

-- ==========================
-- TIRUPATI - HELPDESK
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('tirupati','helpdesk','TTD Pilgrim Information Center',13.68360000,79.34730000,'Main Temple Entrance','Open 24x7','text-emerald-500 bg-emerald-50'),
('tirupati','helpdesk','Railway Station Help Desk',13.62930000,79.42660000,'Tirupati Railway Station','Open','text-emerald-500 bg-emerald-50'),
('tirupati','helpdesk','VQC-1 Volunteer Guide Post',13.68260000,79.34510000,'VQC-1 Entry Gate','Active','text-emerald-500 bg-emerald-50'),
('tirupati','helpdesk','Medical & Emergency Desk',13.68320000,79.34800000,'Near Annaprasadam','Available','text-emerald-500 bg-emerald-50'),
('tirupati','helpdesk','Lost & Found Bureau',13.68300000,79.34700000,'Main Entrance Gate','Open','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- ==========================
-- SABARIMALA - ALL CATEGORIES
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('sabarimala','prasadam','Sannidhanam Free Annadanam Hall',9.43330000,77.08330000,'100m from Sanctum','Open','text-emerald-500 bg-emerald-50'),
('sabarimala','prasadam','Pamba Annadanam Center',9.39500000,77.02000000,'Pamba River Base','Open','text-emerald-500 bg-emerald-50'),
('sabarimala','prasadam','Nilackal Feeding Point',9.33000000,77.01000000,'Base Camp Nilackal','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','prasadam','Erumeli Trust Annadanam',9.38000000,76.98000000,'Erumeli Town','Open','text-emerald-500 bg-emerald-50'),
('sabarimala','prasadam','Devaswom Board Food Counter',9.43400000,77.08400000,'Near Queue Line','Moderate wait','text-amber-500 bg-amber-50'),
('sabarimala','lodging','Devaswom Board Dormitory A',9.43350000,77.08350000,'Sannidhanam','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','lodging','Pamba Devaswom Guest House',9.39550000,77.02050000,'Pamba','Booked','text-amber-500 bg-amber-50'),
('sabarimala','lodging','Nilackal Pilgrim Shelter',9.33100000,77.01100000,'Base Camp','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','lodging','Erumeli Rest House',9.38100000,76.98100000,'Erumeli','Open','text-emerald-500 bg-emerald-50'),
('sabarimala','lodging','Pampa Yatri Nivas',9.39600000,77.02100000,'Near Pamba River','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','cloakroom','Sannidhanam Locker Room',9.43360000,77.08360000,'Near Entrance','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','cloakroom','Pamba Baggage Counter',9.39510000,77.02010000,'Pamba Base','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','cloakroom','Nilackal Storage Hub',9.33050000,77.00950000,'Nilackal','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','cloakroom','Erumeli Luggage Room',9.38050000,76.98050000,'Erumeli','Open','text-emerald-500 bg-emerald-50'),
('sabarimala','cloakroom','Pampa Cloak Room',9.39580000,77.02080000,'Near Pampa River','Crowded','text-amber-500 bg-amber-50'),
('sabarimala','toilet','Sannidhanam Sanitation Block',9.43320000,77.08320000,'Near Queue','Clean','text-emerald-500 bg-emerald-50'),
('sabarimala','toilet','Pamba Restroom Block',9.39480000,77.01980000,'Pamba Base','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','toilet','Nilackal Comfort Station',9.33020000,77.00980000,'Base Camp','Clean','text-emerald-500 bg-emerald-50'),
('sabarimala','toilet','Erumeli Public Restroom',9.38020000,76.98020000,'Erumeli','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','toilet','Trail Restroom Point (Mariyapuzha)',9.41000000,77.05000000,'Mid Trail','Moderate','text-amber-500 bg-amber-50'),
('sabarimala','helpdesk','Devaswom Pilgrim Info Desk',9.43380000,77.08380000,'Sannidhanam','Open 24x7','text-emerald-500 bg-emerald-50'),
('sabarimala','helpdesk','Pamba Help & Medical Center',9.39560000,77.02060000,'Pamba','Active','text-emerald-500 bg-emerald-50'),
('sabarimala','helpdesk','Nilackal Police Help Desk',9.33070000,77.01070000,'Base Camp','Available','text-emerald-500 bg-emerald-50'),
('sabarimala','helpdesk','Erumeli Volunteer Post',9.38070000,76.98070000,'Erumeli','Active','text-emerald-500 bg-emerald-50'),
('sabarimala','helpdesk','Lost & Found Sannidhanam',9.43340000,77.08340000,'Near Main Shrine','Open','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- ==========================
-- VIJAYAWADA - ALL CATEGORIES
-- ==========================
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('vijayawada','prasadam','Kanaka Durga Annadanam Hall',16.51500000,80.60500000,'100m from Temple','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','prasadam','Indrakeeladri Free Meals Center',16.51700000,80.60700000,'Near Ghat','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','prasadam','Rajiv Gandhi Stadium Annadanam',16.50800000,80.61000000,'Near Stadium','Moderately Busy','text-amber-500 bg-amber-50'),
('vijayawada','prasadam','Trust Food Counter - East Gate',16.51600000,80.60600000,'Temple East Gate','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','prasadam','Besant Road Canteen',16.51200000,80.60200000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','lodging','Kanaka Durga Devasthanam Bhavan',16.51520000,80.60520000,'Near Temple Hill','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','lodging','TTD Kalyana Mandapam Guest House',16.51680000,80.60680000,'Temple Road','Booked','text-amber-500 bg-amber-50'),
('vijayawada','lodging','Indra Priya Yatri Nivas',16.50820000,80.61020000,'Near Stadium','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','lodging','Krishna River Lodge',16.51380000,80.60380000,'Near River Ghat','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','lodging','Malladi Pilgrim Shelter',16.51150000,80.60150000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','cloakroom','Kanaka Durga Temple Lockers',16.51510000,80.60510000,'Temple Entrance','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','cloakroom','Ghat Locker Room',16.51710000,80.60710000,'River Ghat','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','cloakroom','Bus Stand Luggage Counter',16.51180000,80.60180000,'Pandit Nehru Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','cloakroom','Railway Station Cloak Room',16.51050000,80.62000000,'Vijayawada Junction','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','cloakroom','Devasthanam Storage Block',16.51620000,80.60620000,'Trust Office','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','toilet','Temple Hill Restrooms',16.51530000,80.60530000,'Hilltop','Clean','text-emerald-500 bg-emerald-50'),
('vijayawada','toilet','Ghat Sanitation Block',16.51720000,80.60720000,'River Ghat','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','toilet','Bus Stand Public Restroom',16.51160000,80.60160000,'Near Bus Stand','Moderate','text-amber-500 bg-amber-50'),
('vijayawada','toilet','Railway Station Comfort Block',16.51060000,80.62010000,'Vijayawada Junction','Clean','text-emerald-500 bg-emerald-50'),
('vijayawada','toilet','Devasthanam Restroom Block',16.51630000,80.60630000,'Trust Grounds','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','helpdesk','Kanaka Durga Pilgrim Info Center',16.51490000,80.60490000,'Main Temple Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('vijayawada','helpdesk','Police Help Desk Ghat',16.51700000,80.60700000,'River Ghat','Active','text-emerald-500 bg-emerald-50'),
('vijayawada','helpdesk','Bus Stand Tourist Counter',16.51190000,80.60190000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('vijayawada','helpdesk','Railway Pilgrim Service Point',16.51070000,80.62020000,'Vijayawada Junction','Available','text-emerald-500 bg-emerald-50'),
('vijayawada','helpdesk','Medical Emergency Desk',16.51540000,80.60540000,'Temple Grounds','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- Generic inserts for remaining hubs using computed coordinates
-- SRISAILAM
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('srisailam','prasadam','Mallikarjuna Free Annadanam Hall',16.07400000,78.86800000,'100m from Temple','Open','text-emerald-500 bg-emerald-50'),
('srisailam','prasadam','Srisailam Trust Meals Counter',16.07580000,78.87000000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('srisailam','prasadam','Pattabhishek Annadanam Center',16.07220000,78.86600000,'Near Bus Stop','Moderately Busy','text-amber-500 bg-amber-50'),
('srisailam','prasadam','Bhramaramba Devi Trust Hall',16.07450000,78.86850000,'East Entrance','Available','text-emerald-500 bg-emerald-50'),
('srisailam','prasadam','Riverside Canteen & Meals',16.07600000,78.87100000,'Near Krishna River','Open','text-emerald-500 bg-emerald-50'),
('srisailam','lodging','Devasthanam Pilgrim Bhavan',16.07410000,78.86810000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('srisailam','lodging','Srisailam Yatri Nivas',16.07590000,78.87010000,'Temple Road','Booked','text-amber-500 bg-amber-50'),
('srisailam','lodging','AP Tourism Guest House',16.07230000,78.86610000,'Near Riverside','Available','text-emerald-500 bg-emerald-50'),
('srisailam','lodging','Forest Rest House',16.07460000,78.86860000,'Near Forest Zone','Open','text-emerald-500 bg-emerald-50'),
('srisailam','lodging','Dharmasala Pilgrim Shelter',16.07610000,78.87110000,'Near Dam','Available','text-emerald-500 bg-emerald-50'),
('srisailam','cloakroom','Temple Entry Locker Room',16.07420000,78.86820000,'Main Entrance','Available','text-emerald-500 bg-emerald-50'),
('srisailam','cloakroom','Bus Stand Baggage Counter',16.07240000,78.86620000,'Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('srisailam','cloakroom','Yatri Nivas Storage Room',16.07600000,78.87020000,'Yatri Nivas GF','Available','text-emerald-500 bg-emerald-50'),
('srisailam','cloakroom','Dam Viewpoint Locker Block',16.07620000,78.87120000,'Near Srisailam Dam','Open','text-emerald-500 bg-emerald-50'),
('srisailam','cloakroom','Devasthanam Cloak Room',16.07430000,78.86830000,'Trust Office','Crowded','text-amber-500 bg-amber-50'),
('srisailam','toilet','Temple Complex Restrooms',16.07440000,78.86840000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('srisailam','toilet','Riverside Sanitation Block',16.07610000,78.87110000,'Near Krishna River','Available','text-emerald-500 bg-emerald-50'),
('srisailam','toilet','Bus Stand Public Restroom',16.07250000,78.86630000,'Near Bus Stand','Moderate','text-amber-500 bg-amber-50'),
('srisailam','toilet','Bhramaramba Devi Restrooms',16.07470000,78.86870000,'Temple Premises','Clean','text-emerald-500 bg-emerald-50'),
('srisailam','toilet','Pilgrim Shelter Restrooms',16.07620000,78.87120000,'Yatri Nivas','Available','text-emerald-500 bg-emerald-50'),
('srisailam','helpdesk','Srisailam Pilgrim Info Center',16.07400000,78.86800000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('srisailam','helpdesk','Police Help Desk',16.07580000,78.87000000,'Temple Entrance','Active','text-emerald-500 bg-emerald-50'),
('srisailam','helpdesk','AP Tourism Enquiry',16.07220000,78.86600000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('srisailam','helpdesk','Medical Aid Post',16.07460000,78.86860000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('srisailam','helpdesk','Volunteer Guide Station',16.07600000,78.87100000,'Near Riverside','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- SIMHACHALAM
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('simhachalam','prasadam','Varaha Lakshmi Narasimha Annadanam',17.76650000,83.25050000,'100m from Temple','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','prasadam','Trust Free Meals Hall',17.76830000,83.25230000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','prasadam','Rushikonda Canteen',17.74830000,83.23230000,'Near Beach','Moderately Busy','text-amber-500 bg-amber-50'),
('simhachalam','prasadam','Bheemunipatnam Food Center',17.89450000,83.45450000,'Near Sea','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','prasadam','Devasthanam Trust Counter',17.76700000,83.25100000,'East Gate','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','lodging','Devasthanam Pilgrim Bhavan',17.76660000,83.25060000,'Hill Top','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','lodging','Simhachalam Yatri Nivas',17.76840000,83.25240000,'Temple Road','Booked','text-amber-500 bg-amber-50'),
('simhachalam','lodging','AP Tourism Rushikonda Lodge',17.74840000,83.23240000,'Beach Road','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','lodging','APTDC Bheemunipatnam Guest',17.89460000,83.45460000,'Beach Side','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','lodging','Pilgrims Shelter Hill Base',17.76710000,83.25110000,'Hill Foot','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','cloakroom','Temple Entry Lockers',17.76670000,83.25070000,'Main Entrance','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','cloakroom','Bus Stand Baggage',17.76850000,83.25250000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','cloakroom','Yatri Nivas Storage',17.74850000,83.23250000,'Guest House GF','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','cloakroom','Devasthanam Cloak Room',17.76720000,83.25120000,'Trust Office','Crowded','text-amber-500 bg-amber-50'),
('simhachalam','cloakroom','Hilltop Mobile Locker',17.76860000,83.25260000,'Near Viewpoint','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','toilet','Temple Complex Restrooms',17.76680000,83.25080000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('simhachalam','toilet','Hill Road Sanitation Block',17.76860000,83.25260000,'Mid Hill Road','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','toilet','Bus Stand Restrooms',17.74860000,83.23260000,'Near Bus Stand','Moderate','text-amber-500 bg-amber-50'),
('simhachalam','toilet','Yatri Nivas Restrooms',17.76730000,83.25130000,'Guest House','Clean','text-emerald-500 bg-emerald-50'),
('simhachalam','toilet','Devasthanam Sanitation Block',17.76870000,83.25270000,'Trust Grounds','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','helpdesk','Devasthanam Pilgrim Info',17.76640000,83.25040000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('simhachalam','helpdesk','Police Help Desk Hilltop',17.76820000,83.25220000,'Hilltop Entrance','Active','text-emerald-500 bg-emerald-50'),
('simhachalam','helpdesk','APTDC Tourist Counter',17.74820000,83.23220000,'Rushikonda Beach','Open','text-emerald-500 bg-emerald-50'),
('simhachalam','helpdesk','Medical Aid Post',17.76690000,83.25090000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('simhachalam','helpdesk','Volunteer Guide Station',17.76880000,83.25280000,'Near Bus Stand','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- ANNAVARAM
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('annavaram','prasadam','Veera Venkata Satyanarayana Annadanam',17.28100000,82.39600000,'100m from Temple','Open','text-emerald-500 bg-emerald-50'),
('annavaram','prasadam','Devasthanam Free Meals Hall',17.28280000,82.39780000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('annavaram','prasadam','Pampa River Canteen',17.27900000,82.39400000,'Near River','Moderately Busy','text-amber-500 bg-amber-50'),
('annavaram','prasadam','Trust Laddu Counter',17.28150000,82.39650000,'East Entrance','Available','text-emerald-500 bg-emerald-50'),
('annavaram','prasadam','Hill Base Food Point',17.28300000,82.39800000,'Hill Foot','Open','text-emerald-500 bg-emerald-50'),
('annavaram','lodging','Devasthanam Pilgrim Bhavan',17.28110000,82.39610000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('annavaram','lodging','Annavaram Yatri Nivas',17.28290000,82.39790000,'Temple Road','Booked','text-amber-500 bg-amber-50'),
('annavaram','lodging','AP Tourism Guest House',17.27910000,82.39410000,'Near River','Available','text-emerald-500 bg-emerald-50'),
('annavaram','lodging','Dharmasala Pilgrim Rest',17.28160000,82.39660000,'Hill Side','Open','text-emerald-500 bg-emerald-50'),
('annavaram','lodging','Pilgrim Shelter Block B',17.28310000,82.39810000,'Hill Foot','Available','text-emerald-500 bg-emerald-50'),
('annavaram','cloakroom','Temple Entry Lockers',17.28120000,82.39620000,'Main Entrance','Available','text-emerald-500 bg-emerald-50'),
('annavaram','cloakroom','Bus Stand Baggage Counter',17.27920000,82.39420000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('annavaram','cloakroom','Yatri Nivas Storage Room',17.28300000,82.39800000,'Guest House GF','Available','text-emerald-500 bg-emerald-50'),
('annavaram','cloakroom','Devasthanam Cloak Room',17.28170000,82.39670000,'Trust Office','Crowded','text-amber-500 bg-amber-50'),
('annavaram','cloakroom','Hill Base Mobile Locker',17.28320000,82.39820000,'Hill Foot','Open','text-emerald-500 bg-emerald-50'),
('annavaram','toilet','Temple Complex Restrooms',17.28130000,82.39630000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('annavaram','toilet','Hill Pathway Sanitation Block',17.28310000,82.39810000,'Mid Path','Available','text-emerald-500 bg-emerald-50'),
('annavaram','toilet','Bus Stand Restrooms',17.27930000,82.39430000,'Near Bus Stand','Moderate','text-amber-500 bg-amber-50'),
('annavaram','toilet','Yatri Nivas Restrooms',17.28180000,82.39680000,'Guest House','Clean','text-emerald-500 bg-emerald-50'),
('annavaram','toilet','Devasthanam Sanitation Block',17.28330000,82.39830000,'Trust Grounds','Available','text-emerald-500 bg-emerald-50'),
('annavaram','helpdesk','Devasthanam Pilgrim Info',17.28090000,82.39590000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('annavaram','helpdesk','Police Help Desk',17.28270000,82.39770000,'Near Entrance','Active','text-emerald-500 bg-emerald-50'),
('annavaram','helpdesk','AP Tourism Enquiry',17.27870000,82.39370000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('annavaram','helpdesk','Medical Aid Post',17.28140000,82.39640000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('annavaram','helpdesk','Volunteer Guide Station',17.28360000,82.39860000,'Hill Foot','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- MADURAI MEENAKSHI
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('madurai_meenakshi','prasadam','Meenakshi Amman Annadanam Hall',9.91950000,78.11930000,'Inside Temple Complex','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','prasadam','East Tower Free Meals Center',9.92130000,78.12110000,'Near East Gopuram','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','prasadam','HR & CE Trust Canteen',9.91770000,78.11750000,'Near West Gate','Moderately Busy','text-amber-500 bg-amber-50'),
('madurai_meenakshi','prasadam','Vaigai River Annadanam',9.93950000,78.12000000,'Near Vaigai River','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','prasadam','Alagar Koil Road Food Counter',9.95000000,78.09000000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','lodging','Madurai Devasthanam Pilgrim Bhavan',9.91960000,78.11940000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','lodging','TTDC Yatri Nivas Madurai',9.92140000,78.12120000,'Near East Gate','Booked','text-amber-500 bg-amber-50'),
('madurai_meenakshi','lodging','Tamil Nadu Tourism Guest House',9.91780000,78.11760000,'Near Bypass','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','lodging','Dharmasala Pilgrim Rest',9.93960000,78.12010000,'Near River','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','lodging','Meenakshi Bhavan Complex',9.95010000,78.09010000,'Temple Road','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','cloakroom','East Gopuram Locker Room',9.91970000,78.11950000,'East Gopuram','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','cloakroom','West Gate Baggage Counter',9.92150000,78.12130000,'West Entrance','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','cloakroom','Railway Station Cloak Room',9.91790000,78.11770000,'Madurai Junction','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','cloakroom','Bus Stand Storage Hub',9.93970000,78.12020000,'Mattuthavani','Crowded','text-amber-500 bg-amber-50'),
('madurai_meenakshi','cloakroom','HR & CE Locker Block',9.95020000,78.09020000,'Trust Office','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','toilet','Temple Complex Restrooms',9.91950000,78.11930000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','toilet','East Gopuram Sanitation Block',9.92160000,78.12140000,'East Side','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','toilet','Railway Station Restrooms',9.91800000,78.11780000,'Madurai Junction','Moderate','text-amber-500 bg-amber-50'),
('madurai_meenakshi','toilet','Bus Stand Comfort Block',9.93980000,78.12030000,'Mattuthavani','Clean','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','toilet','HR & CE Sanitation Block',9.95030000,78.09030000,'Trust Grounds','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','helpdesk','Meenakshi Temple Pilgrim Info',9.91940000,78.11920000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','helpdesk','HR & CE Tourist Counter',9.92170000,78.12150000,'East Gopuram','Active','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','helpdesk','Madurai City Police Help',9.91810000,78.11790000,'Near Temple','Open','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','helpdesk','Medical Emergency Post',9.91980000,78.11960000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('madurai_meenakshi','helpdesk','TTDC Tourist Bureau',9.95040000,78.09040000,'City Center','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- VARANASI KASHI
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('varanasi_kashi','prasadam','Kashi Vishwanath Annadanam Hall',25.31090000,83.01070000,'Near Temple','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','prasadam','Dashashwamedh Ghat Free Meals',25.30700000,83.01000000,'Near Ghat','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','prasadam','Manikarnika Ghat Trust Canteen',25.31200000,83.01200000,'Near Cremation Ghat','Moderately Busy','text-amber-500 bg-amber-50'),
('varanasi_kashi','prasadam','Assi Ghat Annadanam Center',25.28000000,83.00700000,'Assi Ghat','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','prasadam','BHU Campus Food Counter',25.26800000,82.98700000,'BHU Campus Gate','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','lodging','UP Tourism Varanasi Bhavan',25.31100000,83.01080000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','lodging','Yatri Nivas Kashi',25.30710000,83.01010000,'Near Dashashwamedh','Booked','text-amber-500 bg-amber-50'),
('varanasi_kashi','lodging','Ganga View Dharamshala',25.31210000,83.01210000,'Near Manikarnika','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','lodging','Assi Ghat Pilgrim Lodge',25.28010000,83.00710000,'Assi Ghat','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','lodging','BHU Rest House',25.26810000,82.98710000,'BHU Campus','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','cloakroom','Kashi Vishwanath Locker Room',25.31120000,83.01090000,'Temple Entrance','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','cloakroom','Ghat Baggage Counter',25.30720000,83.01020000,'Dashashwamedh Ghat','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','cloakroom','Railway Station Cloak Room',25.31500000,82.99400000,'Varanasi Junction','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','cloakroom','Bus Stand Storage Hub',25.32300000,82.99800000,'Varanasi Bus Stand','Crowded','text-amber-500 bg-amber-50'),
('varanasi_kashi','cloakroom','Assi Ghat Locker Block',25.28020000,83.00720000,'Assi Ghat','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','toilet','Temple Complex Restrooms',25.31090000,83.01070000,'Near Vishwanath','Clean','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','toilet','Ghat Sanitation Block',25.30730000,83.01030000,'Near Dashashwamedh','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','toilet','Railway Station Restrooms',25.31510000,82.99410000,'Varanasi Junction','Moderate','text-amber-500 bg-amber-50'),
('varanasi_kashi','toilet','Bus Stand Comfort Block',25.32310000,82.99810000,'Bus Stand','Clean','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','toilet','Assi Ghat Sanitation Block',25.28030000,83.00730000,'Assi Ghat','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','helpdesk','Kashi Temple Pilgrim Info',25.31080000,83.01060000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','helpdesk','Ghat Police Help Desk',25.30740000,83.01040000,'Dashashwamedh Ghat','Active','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','helpdesk','UP Tourism Tourist Counter',25.31520000,82.99420000,'Near Station','Open','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','helpdesk','Medical Emergency Post',25.31130000,83.01100000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('varanasi_kashi','helpdesk','Assi Ghat Info Point',25.28040000,83.00740000,'Assi Ghat','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- PURI JAGANNATH
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('puri_jagannath','prasadam','Jagannath Temple Mahaprasad Hall',19.80490000,85.81790000,'Inside Temple','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','prasadam','Ananda Bazaar Free Meals',19.80670000,85.81970000,'Ananda Bazaar','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','prasadam','Grand Road Trust Canteen',19.80310000,85.81610000,'Grand Road','Moderately Busy','text-amber-500 bg-amber-50'),
('puri_jagannath','prasadam','Swargadwar Beach Annadanam',19.79900000,85.82200000,'Near Swargadwar','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','prasadam','OTDC Food Center',19.80500000,85.81800000,'Near Sea Beach','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','lodging','Jagannath Nilayam Pilgrim Bhavan',19.80500000,85.81800000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','lodging','OTDC Puri Yatri Nivas',19.80680000,85.81980000,'Sea Beach Road','Booked','text-amber-500 bg-amber-50'),
('puri_jagannath','lodging','Odisha Tourism Guest House',19.80320000,85.81620000,'Grand Road','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','lodging','Dharmasala Pilgrim Rest',19.79910000,85.82210000,'Near Swargadwar','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','lodging','Sea View Pilgrim Lodge',19.80510000,85.81810000,'Sea Side','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','cloakroom','Temple Gate Locker Room',19.80490000,85.81790000,'Singhadwara Gate','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','cloakroom','Grand Road Baggage Counter',19.80690000,85.81990000,'Grand Road','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','cloakroom','Railway Station Cloak Room',19.80200000,85.82000000,'Puri Station','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','cloakroom','Bus Stand Storage Hub',19.80800000,85.82100000,'Near Bus Stand','Crowded','text-amber-500 bg-amber-50'),
('puri_jagannath','cloakroom','Beach Road Locker Block',19.79920000,85.82220000,'Sea Beach','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','toilet','Temple Complex Restrooms',19.80490000,85.81790000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('puri_jagannath','toilet','Grand Road Sanitation Block',19.80700000,85.82000000,'Grand Road','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','toilet','Railway Station Restrooms',19.80210000,85.82010000,'Puri Station','Moderate','text-amber-500 bg-amber-50'),
('puri_jagannath','toilet','Bus Stand Comfort Block',19.80810000,85.82110000,'Near Bus Stand','Clean','text-emerald-500 bg-emerald-50'),
('puri_jagannath','toilet','Beach Sanitation Hub',19.79930000,85.82230000,'Sea Beach','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','helpdesk','Jagannath Temple Pilgrim Info',19.80480000,85.81780000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('puri_jagannath','helpdesk','Police Help Desk Grand Road',19.80710000,85.82010000,'Grand Road','Active','text-emerald-500 bg-emerald-50'),
('puri_jagannath','helpdesk','OTDC Tourist Counter',19.80330000,85.81630000,'Sea Beach Road','Open','text-emerald-500 bg-emerald-50'),
('puri_jagannath','helpdesk','Medical Emergency Post',19.80520000,85.81820000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('puri_jagannath','helpdesk','Swargadwar Info Point',19.79940000,85.82240000,'Swargadwar','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- KEDARNATH
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('kedarnath','prasadam','Kedarnath Temple Annadanam',30.73520000,79.06690000,'Near Temple','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','prasadam','BKTC Free Meals Hall',30.73700000,79.06870000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','prasadam','Gaurikund Base Camp Canteen',30.65000000,79.04000000,'Gaurikund Base','Moderately Busy','text-amber-500 bg-amber-50'),
('kedarnath','prasadam','Sonprayag Annadanam Center',30.62700000,79.02200000,'Sonprayag','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','prasadam','Guptkashi Trust Hall',30.52700000,79.07200000,'Guptkashi','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','lodging','BKTC Pilgrim Lodge Kedarnath',30.73530000,79.06700000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','lodging','Gaurikund GMVN Yatri Nivas',30.65010000,79.04010000,'Gaurikund','Booked','text-amber-500 bg-amber-50'),
('kedarnath','lodging','Sonprayag Rest House',30.62710000,79.02210000,'Sonprayag','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','lodging','Guptkashi Pilgrim Shelter',30.52710000,79.07210000,'Guptkashi','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','lodging','Ramwara Tent Camp',30.69000000,79.05500000,'Mid Trek','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','cloakroom','Temple Entry Lockers',30.73540000,79.06710000,'Main Entrance','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','cloakroom','Gaurikund Baggage Counter',30.65020000,79.04020000,'Base Camp','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','cloakroom','Sonprayag Luggage Room',30.62720000,79.02220000,'Sonprayag','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','cloakroom','Guptkashi Cloak Room',30.52720000,79.07220000,'Guptkashi Bus Stand','Crowded','text-amber-500 bg-amber-50'),
('kedarnath','cloakroom','Ramwara Mobile Locker',30.69010000,79.05510000,'Mid Trek Point','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','toilet','Temple Restrooms',30.73520000,79.06690000,'Near Temple','Clean','text-emerald-500 bg-emerald-50'),
('kedarnath','toilet','Gaurikund Sanitation Block',30.65030000,79.04030000,'Base Camp','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','toilet','Sonprayag Restroom',30.62730000,79.02230000,'Sonprayag','Moderate','text-amber-500 bg-amber-50'),
('kedarnath','toilet','Guptkashi Public Restroom',30.52730000,79.07230000,'Guptkashi','Clean','text-emerald-500 bg-emerald-50'),
('kedarnath','toilet','Ramwara Trek Sanitation',30.69020000,79.05520000,'Mid Trek','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','helpdesk','BKTC Pilgrim Info Kedarnath',30.73510000,79.06680000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('kedarnath','helpdesk','Gaurikund Police Post',30.65040000,79.04040000,'Base Camp','Active','text-emerald-500 bg-emerald-50'),
('kedarnath','helpdesk','Sonprayag Disaster Mgmt Desk',30.62740000,79.02240000,'Sonprayag','Open','text-emerald-500 bg-emerald-50'),
('kedarnath','helpdesk','Medical Aid Post Ramwara',30.69030000,79.05530000,'Mid Trek','Available','text-emerald-500 bg-emerald-50'),
('kedarnath','helpdesk','Uttarakhand Tourism Counter Guptkashi',30.52740000,79.07240000,'Guptkashi','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- BADRINATH
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('badrinath','prasadam','Badrinath Temple Annadanam Hall',30.74330000,79.49380000,'Near Temple','Open','text-emerald-500 bg-emerald-50'),
('badrinath','prasadam','BKTC Free Meals Center',30.74510000,79.49560000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('badrinath','prasadam','Mana Village Trust Canteen',30.74800000,79.51000000,'Mana Village','Moderately Busy','text-amber-500 bg-amber-50'),
('badrinath','prasadam','Joshimath Annadanam',30.55700000,79.56400000,'Joshimath','Available','text-emerald-500 bg-emerald-50'),
('badrinath','prasadam','Vishnuprayag Food Point',30.59200000,79.57100000,'Vishnuprayag','Open','text-emerald-500 bg-emerald-50'),
('badrinath','lodging','BKTC Pilgrim Lodge Badrinath',30.74340000,79.49390000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('badrinath','lodging','Joshimath GMVN Yatri Nivas',30.55710000,79.56410000,'Joshimath','Booked','text-amber-500 bg-amber-50'),
('badrinath','lodging','Mana Village Rest House',30.74810000,79.51010000,'Mana Village','Available','text-emerald-500 bg-emerald-50'),
('badrinath','lodging','Vishnuprayag Pilgrim Shelter',30.59210000,79.57110000,'Vishnuprayag','Open','text-emerald-500 bg-emerald-50'),
('badrinath','lodging','Badri Valley Dharamshala',30.74520000,79.49570000,'Temple Road','Available','text-emerald-500 bg-emerald-50'),
('badrinath','cloakroom','Temple Entry Lockers',30.74350000,79.49400000,'Main Entrance','Available','text-emerald-500 bg-emerald-50'),
('badrinath','cloakroom','Joshimath Baggage Counter',30.55720000,79.56420000,'Joshimath','Open','text-emerald-500 bg-emerald-50'),
('badrinath','cloakroom','BKTC Cloak Room',30.74530000,79.49580000,'Trust Office','Available','text-emerald-500 bg-emerald-50'),
('badrinath','cloakroom','Mana Village Luggage Room',30.74820000,79.51020000,'Mana Village','Crowded','text-amber-500 bg-amber-50'),
('badrinath','cloakroom','Vishnuprayag Locker Block',30.59220000,79.57120000,'Vishnuprayag','Open','text-emerald-500 bg-emerald-50'),
('badrinath','toilet','Temple Complex Restrooms',30.74330000,79.49380000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('badrinath','toilet','Joshimath Sanitation Block',30.55730000,79.56430000,'Joshimath','Available','text-emerald-500 bg-emerald-50'),
('badrinath','toilet','BKTC Restroom Block',30.74540000,79.49590000,'Temple Road','Moderate','text-amber-500 bg-amber-50'),
('badrinath','toilet','Mana Village Public Restroom',30.74830000,79.51030000,'Mana Village','Clean','text-emerald-500 bg-emerald-50'),
('badrinath','toilet','Vishnuprayag Sanitation Hub',30.59230000,79.57130000,'Vishnuprayag','Available','text-emerald-500 bg-emerald-50'),
('badrinath','helpdesk','BKTC Pilgrim Info Badrinath',30.74320000,79.49370000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('badrinath','helpdesk','Joshimath Police Post',30.55740000,79.56440000,'Joshimath','Active','text-emerald-500 bg-emerald-50'),
('badrinath','helpdesk','Uttarakhand Tourism Counter',30.74550000,79.49600000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('badrinath','helpdesk','Medical Aid Post Mana',30.74840000,79.51040000,'Mana Village','Available','text-emerald-500 bg-emerald-50'),
('badrinath','helpdesk','Disaster Mgmt Desk Vishnuprayag',30.59240000,79.57140000,'Vishnuprayag','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;

-- SOMNATH
INSERT INTO facility_locations (hub_id, category, name, latitude, longitude, distance_label, status, status_color) VALUES
('somnath','prasadam','Somnath Temple Annadanam Hall',20.88800000,70.40100000,'Inside Temple','Open','text-emerald-500 bg-emerald-50'),
('somnath','prasadam','Trust Free Meals Counter',20.88980000,70.40280000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('somnath','prasadam','Prabhasa Patan Canteen',20.88620000,70.39920000,'Near Sea','Moderately Busy','text-amber-500 bg-amber-50'),
('somnath','prasadam','Veraval Road Food Center',20.90700000,70.36800000,'Near Veraval','Available','text-emerald-500 bg-emerald-50'),
('somnath','prasadam','GTDC Refreshment Center',20.88810000,70.40110000,'Near Beach','Open','text-emerald-500 bg-emerald-50'),
('somnath','lodging','Somnath Trust Pilgrim Bhavan',20.88810000,70.40110000,'Near Temple','Available','text-emerald-500 bg-emerald-50'),
('somnath','lodging','GTDC Somnath Yatri Nivas',20.88990000,70.40290000,'Temple Road','Booked','text-amber-500 bg-amber-50'),
('somnath','lodging','Gujarat Tourism Guest House',20.88630000,70.39930000,'Near Sea','Available','text-emerald-500 bg-emerald-50'),
('somnath','lodging','Veraval Pilgrim Lodge',20.90710000,70.36810000,'Veraval','Open','text-emerald-500 bg-emerald-50'),
('somnath','lodging','Dharmasala Somnath',20.88820000,70.40120000,'Temple Side','Available','text-emerald-500 bg-emerald-50'),
('somnath','cloakroom','Temple Entry Lockers',20.88800000,70.40100000,'Main Gate','Available','text-emerald-500 bg-emerald-50'),
('somnath','cloakroom','Trust Baggage Counter',20.89000000,70.40300000,'Temple Road','Open','text-emerald-500 bg-emerald-50'),
('somnath','cloakroom','Railway Station Cloak Room',20.90720000,70.36820000,'Veraval Station','Available','text-emerald-500 bg-emerald-50'),
('somnath','cloakroom','Bus Stand Storage Hub',20.88640000,70.39940000,'Bus Stand','Crowded','text-amber-500 bg-amber-50'),
('somnath','cloakroom','Beach Locker Block',20.88830000,70.40130000,'Near Sea','Open','text-emerald-500 bg-emerald-50'),
('somnath','toilet','Temple Complex Restrooms',20.88800000,70.40100000,'Inside Complex','Clean','text-emerald-500 bg-emerald-50'),
('somnath','toilet','Beach Sanitation Block',20.89010000,70.40310000,'Sea Side','Available','text-emerald-500 bg-emerald-50'),
('somnath','toilet','Railway Station Restrooms',20.90730000,70.36830000,'Veraval Station','Moderate','text-amber-500 bg-amber-50'),
('somnath','toilet','Bus Stand Comfort Block',20.88650000,70.39950000,'Bus Stand','Clean','text-emerald-500 bg-emerald-50'),
('somnath','toilet','Trust Sanitation Block',20.88840000,70.40140000,'Temple Grounds','Available','text-emerald-500 bg-emerald-50'),
('somnath','helpdesk','Somnath Temple Pilgrim Info',20.88790000,70.40090000,'Main Gate','Open 24x7','text-emerald-500 bg-emerald-50'),
('somnath','helpdesk','Police Help Desk Temple',20.89020000,70.40320000,'Temple Entrance','Active','text-emerald-500 bg-emerald-50'),
('somnath','helpdesk','GTDC Tourist Counter',20.88660000,70.39960000,'Near Bus Stand','Open','text-emerald-500 bg-emerald-50'),
('somnath','helpdesk','Medical Emergency Post',20.88850000,70.40150000,'Temple Complex','Available','text-emerald-500 bg-emerald-50'),
('somnath','helpdesk','Veraval Tourist Info',20.90740000,70.36840000,'Veraval','Active','text-emerald-500 bg-emerald-50')
ON CONFLICT DO NOTHING;
