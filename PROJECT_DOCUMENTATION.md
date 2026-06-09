# 🙏 Darshanam AI — National Pilgrimage Intelligence Platform

> **Version:** 2.0 | **Last Updated:** May 15, 2026  
> **Stack:** React 18 + Vite + Node.js/Express + PostgreSQL + Leaflet + OSRM  
> **License:** Private

---

## 📋 Table of Contents

1.  [Project Overview](#-project-overview)
2.  [Key Features](#-key-features)
3.  [Architecture](#-architecture)
4.  [Tech Stack](#-tech-stack)
5.  [Project Structure](#-project-structure)
6.  [Setup & Installation](#-setup--installation)
7.  [Running the Project](#-running-the-project)
8.  [Frontend Components](#-frontend-components)
9.  [Backend API Reference](#-backend-api-reference)
10.  [Services Layer](#-services-layer)
11.  [Map & Navigation System](#-map--navigation-system)
12.  [AI Intelligence System](#-ai-intelligence-system)
13.  [Data Sources](#-data-sources)
14.  [Environment Variables](#-environment-variables)
15.  [Deployment](#-deployment)
16.  [Troubleshooting](#-troubleshooting)

---

## 🌟 Project Overview

**Darshanam AI** is a production-grade, AI-powered pilgrimage intelligence platform that provides real-time crowd monitoring, route navigation, wait-time predictions, and voice-assisted guidance for **12 major pilgrimage hubs across India**.

### Supported Pilgrimage Hubs

| # | Hub | State | Type |
| --- | --- | --- | --- |
| 1 | Tirumala (Tirupati) | Andhra Pradesh | Hill Temple |
| 2 | Kanaka Durga (Vijayawada) | Andhra Pradesh | River Temple |
| 3 | Srisailam | Andhra Pradesh | Forest Temple |
| 4 | Simhachalam | Andhra Pradesh | Hill Temple |
| 5 | Annavaram | Andhra Pradesh | Hill Temple |
| 6 | Sabarimala | Kerala | Forest Trek Temple |
| 7 | Meenakshi (Madurai) | Tamil Nadu | City Temple |
| 8 | Kashi Vishwanath (Varanasi) | Uttar Pradesh | River Temple |
| 9 | Jagannath (Puri) | Odisha | City Temple |
| 10 | Kedarnath | Uttarakhand | Mountain Temple |
| 11 | Badrinath | Uttarakhand | Mountain Temple |
| 12 | Rameswaram | Tamil Nadu | Island Temple |

---

## ✨ Key Features

### 🗺️ Interactive GIS Map

-   Google Maps tile layers (Roads, Satellite, Terrain, Traffic, Dark mode)
-   Real-time node markers for temples, toilets, parking, hospitals, lockers
-   Click-anywhere navigation with automatic reverse geocoding
-   Turn-by-turn route guidance with OSRM engine
-   Travel mode selector: 🚗 Drive / 🚶 Walk / 🥾 Trek
-   Sacred waypoint injection for temple-specific routes

### 🤖 AI Chatbot (Mission Oracle)

-   Natural language pilgrimage queries
-   Hub-specific AI modules (Tirupati, Srisailam, Sabarimala, etc.)
-   Spell correction and intent detection
-   Multi-hub “From → To” route parsing
-   Voice input/output via “Darshan Siri”

### 📊 Real-Time Telemetry

-   Live crowd density monitoring across all 12 hubs
-   Wait time estimation and queue status
-   Weather integration per temple location
-   Transit fleet tracking with bus/shuttle positions
-   Server-Sent Events (SSE) for live dashboard updates

### 🧭 Navigation System

-   GPS-based current location detection
-   OSRM road-following route calculation
-   Backend proxy with 5-minute route caching
-   Reverse geocoding with 3-layer caching (client → backend → Nominatim)
-   “Navigate Here” button on every map marker
-   Click-anywhere map navigation with auto place name detection

### 📱 Progressive Web App (PWA)

-   Installable on mobile devices
-   Offline service worker support
-   Responsive design for all screen sizes

### 🆘 Emergency & Safety

-   SOS emergency protocols with helpline numbers
-   Evacuation route overlays
-   Emergency incident reporting
-   Medical facility locator on map

---

## 🏗️ Architecture

text

Copy

text

Copy

```
┌─────────────────────────────────────────────────┐│                    CLIENT (Vite + React)         ││  ┌──────────┐  ┌──────────┐  ┌──────────────┐   ││  │ Landing  │  │  GisMap   │  │  Sector      │   ││  │  Page    │  │ (Leaflet) │  │  Intelligence│   ││  └────┬─────┘  └────┬─────┘  └──────┬───────┘   ││       │              │               │           ││  ┌────┴──────────────┴───────────────┴────────┐  ││  │              App.jsx (State Provider)       │  ││  └────────────────────┬───────────────────────┘  ││                       │                          ││  ┌────────────────────┴───────────────────────┐  ││  │           Services Layer                    │  ││  │  routeService │ liveDataService │ aiProvider│  ││  └────────────────────┬───────────────────────┘  │└───────────────────────┼──────────────────────────┘                        │ HTTP / SSE┌───────────────────────┼──────────────────────────┐│              BACKEND (Node.js + Express)          ││  ┌────────────────────┴───────────────────────┐  ││  │              server/index.js                │  ││  └────┬────────┬────────┬──────────┬──────────┘  ││       │        │        │          │              ││  ┌────┴──┐ ┌───┴──┐ ┌───┴───┐ ┌───┴────────┐    ││  │  DB   │ │  AI  │ │Teleme-│ │ Navigation │    ││  │Routes │ │Routes│ │ try   │ │  Routes    │    ││  └───────┘ └──────┘ └───────┘ └────────────┘    ││                                                   ││  ┌─────────────────────────────────────────────┐  ││  │ liveDataService │ scrapers │ crowdMood      │  ││  └─────────────────────────────────────────────┘  │└───────────────────────┬──────────────────────────┘                        │              ┌─────────┴──────────┐              │   PostgreSQL DB    │              │   (Darshanam_AI)   │              └────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React 18 | UI framework with lazy loading |
| Vite 5 | Build tool and dev server |
| Leaflet + react-leaflet | Interactive map rendering |
| Framer Motion | Animations and transitions |
| Tailwind CSS 4 | Utility-first styling |
| Lucide React | Icon library |
| Web Speech API | Voice input/output |

**Backend Tech Stack**

| Technology | Purpose |
| --- | --- |
| Node.js (v18+) | Server runtime |
| Express 5 | HTTP framework |
| PostgreSQL (pg) | Database |
| Axios + Cheerio | Web scraping for live data |
| OSRM | Route calculation engine |
| Nominatim | Reverse geocoding |
| dotenv | Environment configuration |

**AI / ML Tech Stack**

| Technology | Purpose |
| --- | --- |
| Groq SDK | LLM inference (Llama models) |
| Google Generative AI | Gemini model fallback |
| TensorFlow.js + COCO-SSD | Vision-based crowd detection |
| RAG (Python/Flask) | Semantic search over temple knowledge |

---

## 📁 Project Structure

text

Copy

text

Copy

```
Darshnam_AI/├── public/                    # Static assets, audio files, PWA icons├── server/                    # Backend (Node.js/Express)│   ├── index.js               # Server entry point, route registration│   ├── routes/│   │   ├── aiRoutes.js        # /api/ai/* — AI chat endpoints│   │   ├── dbRoutes.js        # /api/* — Database CRUD endpoints│   │   ├── telemetryRoutes.js # /api/* — Live telemetry endpoints│   │   └── navigationRoutes.js# /api/route, /api/geocode — Navigation│   ├── liveDataService.js     # Real-time scraper engine (12 hubs)│   ├── scrapers.js            # Web scraping logic per hub│   ├── systemPrompt.js        # AI system prompt configuration│   ├── nlu.js                 # Natural Language Understanding│   ├── db.js                  # PostgreSQL connection pool│   ├── initDb.js              # Database schema migrations│   └── data/                  # Static backend data files├── src/                       # Frontend (React)│   ├── App.jsx                # Root component, state provider│   ├── main.jsx               # Vite entry point│   ├── index.css              # Global styles│   ├── components/            # 31 React components│   │   ├── LandingPage.jsx    # Home page with nav panels│   │   ├── GisMap.jsx         # Full GIS map with navigation│   │   ├── SectorIntelligence.jsx # Hub dashboard│   │   ├── AiChatbot.jsx      # AI chat interface│   │   ├── PilgrimGuide.jsx   # 5-tab help/onboarding guide│   │   ├── VoiceController.jsx# "Darshan Siri" voice interface│   │   └── ... (26 more)│   ├── services/              # 25 service modules│   │   ├── routeService.js    # OSRM routing + geocoding│   │   ├── liveDataService.js # Frontend telemetry consumer│   │   ├── aiProvider.js      # AI model abstraction layer│   │   ├── tirupatiAi.js      # Tirupati-specific AI module│   │   └── ... (21 more)│   └── data/                  # Static frontend data│       ├── templeKnowledge.js  # 195+ hub knowledge base│       ├── ghatRoadPaths.js    # Ghat road coordinate paths│       └── templeHistoryData.js# Historical timelines├── rag/                       # RAG semantic search (Python/Flask)│   ├── server.py              # Flask API server│   ├── build_embeddings.py    # Embedding generator│   └── query_embeddings.py    # Semantic query engine├── package.json               # Frontend dependencies├── vite.config.js             # Vite + PWA configuration└── vercel.json                # Deployment config
```

---

## 🚀 Setup & Installation

### Prerequisites

-   **Node.js** v18+ ([nodejs.org](https://nodejs.org))
-   **PostgreSQL** 14+ ([postgresql.org](https://www.postgresql.org))
-   **Python 3.9+** (only for RAG server, optional)

### Step 1: Clone & Install Frontend

bash

Copy

bash

Copy

```bash
git clone <repository-url>cd Darshnam_AInpm install
```

### Step 2: Install Backend

bash

Copy

bash

Copy

```bash
cd servernpm install
```

### Step 3: Configure Environment

bash

Copy

bash

Copy

```bash
# Root .env (frontend)cp .env.example .env# Server .envcp server/.env.example server/.env# Edit server/.env with your PostgreSQL credentials and API keys
```

### Step 4: Initialize Database

bash

Copy

bash

Copy

```bash
cd servernode initDb.js
```

---

## ▶️ Running the Project

### Development Mode

bash

Copy

bash

Copy

```bash
# Terminal 1: Backend (port 5000)cd servernpm start# Terminal 2: Frontend (port 5173)npm run dev
```

### Production Build

bash

Copy

bash

Copy

```bash
npm run build        # Creates dist/ foldernpm run preview      # Preview production build locally
```

### RAG Server (Optional)

bash

Copy

bash

Copy

```bash
cd ragpip install -r requirements.txtpython server.py     # Runs on port 5001
```

---

## 🧩 Frontend Components

<details>
<summary><b>Core Pages</b></summary>

| Component | File | Description |
| --- | --- | --- |
| **LandingPage** | `LandingPage.jsx` | Home page with 7 navigation panels (About, Dashboard, FAQ, Wait Calculator, Devotee Wall, Grid Hubs, Resources) |
| **GisMap** | `GisMap.jsx` | Full interactive map with markers, route navigation, click-to-navigate, layer switching |
| **SectorIntelligence** | `SectorIntelligence.jsx` | Per-hub dashboard with crowd, weather, queue, transit data |
| **UnifiedDashboard** | `UnifiedDashboard.jsx` | Combined analytics view across all hubs |

</details>

<details>
<summary><b>AI & Interaction</b></summary>

## 🧾 Database Files & Cleanup

- **Primary DB:** This project uses PostgreSQL via the `server/db.js` pool. Do not remove `server/db.js` — it is required by multiple backend modules.
- **Local DB files:** If you have local SQLite or `.db` files left from experiments, they are safe to remove but should be backed up first.

There's a safe utility to locate and back up local DB files:

```bash
# List and copy found DB files to `backups/db-backup-<timestamp>`:
npm run cleanup:db

# Move files instead of copying:
npm run cleanup:db -- --move

# Copy then permanently delete originals (requires confirmation flag):
npm run cleanup:db -- --delete --yes
```

The `.gitignore` has been updated to ignore `*.db`, `*.sqlite`, and the `backups/` folder to avoid accidentally committing database snapshots.

| Component | File | Description |
| --- | --- | --- |
| **AiChatbot** | `AiChatbot.jsx` | Natural language chat interface with hub-specific intelligence |
| **VoiceController** | `VoiceController.jsx` | “Darshan Siri” — voice input with auto-silence detection |
| **PilgrimGuide** | `PilgrimGuide.jsx` | 5-tab help system: About, Map Guide, How-to, AI Examples, Emergency/SOS |
| **AskMapController** | `AskMapController.jsx` | Map-integrated AI query handler |

</details>

<details>
<summary><b>Planning & Prediction</b></summary>

| Component | File | Description |
| --- | --- | --- |
| **PilgrimPlanner** | `PilgrimPlanner.jsx` | Multi-day trip planner across hubs |
| **DarshanForecaster** | `DarshanForecaster.jsx` | Wait time prediction engine |
| **CrowdPredictor** | `CrowdPredictor.jsx` | ML-based crowd density forecaster |
| **BookingHelper** | `BookingHelper.jsx` | Accommodation & ticket booking guide |

</details>

<details>
<summary><b>Community & Tracking</b></summary>

| Component | File | Description |
| --- | --- | --- |
| **DevoteeCommunity** | `DevoteeCommunity.jsx` | Pilgrim social wall for sharing experiences |
| **PilgrimPassport** | `PilgrimPassport.jsx` | Personal pilgrimage journal & achievements |
| **SpiritualTracker** | `SpiritualTracker.jsx` | Spiritual practice logging |
| **TempleDiscovery** | `TempleDiscovery.jsx` | Explore & discover new temples |

</details>

<details>
<summary><b>Map Overlays</b></summary>

| Component | File | Description |
| --- | --- | --- |
| **HeatmapOverlay** | `HeatmapOverlay.jsx` | Crowd density heat visualization |
| **MapPOILayer** | `MapPOILayer.jsx` | Points of interest layer |
| **GeoVisionScanner** | `GeoVisionScanner.jsx` | TensorFlow.js camera-based crowd detection |
| **HistoricalTimeline** | `HistoricalTimeline.jsx` | Temple history popups on markers |

</details>

---

## 🔌 Backend API Reference

<details>
<summary><b>Navigation Routes (`/api`)</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/route` | Calculate road route between two points |
| `GET` | `/api/route/waypoints/:sector` | Get sacred waypoints for a temple sector |
| `GET` | `/api/geocode/reverse?lat=&lng=` | Reverse geocode coordinates to place name |

#### POST /api/route
```json
// Request
{ "from": [16.49, 80.71], "to": [13.63, 79.42], "mode": "driving", "sector": "tirupati" }

// Response
{
  "coordinates": [[16.49, 80.71], ...],
  "distance": "261.1",
  "duration": "3 hr 18 min",
  "steps": [{ "name": "NH65", "distance": 4300, "maneuver": { "type": "turn" } }],
  "sacredWaypoints": [{ "name": "Alipiri Gate", "coords": [13.65, 79.40], "note": "..." }],
  "source": "OSRM_BACKEND_PROXY"
}
```

</details>

<details>
<summary><b>AI Routes (`/api/ai`)</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/chat` | Send a chat message to the AI |
| `POST` | `/api/ai/context` | Get AI context for a hub |

</details>

<details>
<summary><b>Telemetry Routes (`/api`)</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/live-all` | Fetch all sectors telemetry snapshot |
| `GET` | `/api/live-sse` | SSE stream for live telemetry updates |
| `GET` | `/api/live/:sector` | Single sector live data |

</details>

<details>
<summary><b>Database Routes (`/api`)</b></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/hubs` | List all pilgrimage hubs |
| `GET` | `/api/temples` | List all temples |
| `POST` | `/api/incidents` | Submit an emergency incident |

</details>

---

## ⚙️ Services Layer

<details>
<summary><b>Frontend Services</b></summary>

| Service | File | Key Exports |
|---|---|---|
| **routeService** | `routeService.js` | `fetchRoadRoute()`, `reverseGeocode()`, `fetchSacredWaypoints()` |
| **liveDataService** | `liveDataService.js` | `fetchRealTimeStatus()`, `fetchAllSectorsData()`, `subscribeToLiveTelemetry()` |
| **aiProvider** | `aiProvider.js` | `callAI()` — unified AI model abstraction |
| **voiceService** | `voiceService.js` | Speech recognition & synthesis |
| **predictionService** | `predictionService.js` | `predictWaitTimeHours()`, `getOptimalVisitWindow()` |
| **spellCorrector** | `spellCorrector.js` | `correctNearest()` for temple name fuzzy matching |
| **universalRouteParser** | `universalRouteParser.js` | `detectAndResolveRoute()` for “From X to Y” queries |

</details>

<details>
<summary><b>Hub-Specific AI Modules</b></summary>

Each hub has a dedicated AI service with deep domain knowledge:

| Module | Hubs Covered |
|---|---|
| `tirupatiAi.js` | Tirumala, TTD services, Laddu booking |
| `vijayawadaAi.js` | Kanaka Durga, Krishna River temples |
| `srisailamAi.js` | Srisailam, Pathala Ganga, forest routes |
| `simhachalamAi.js` | Simhachalam, Vizag area temples |
| `annavaramAi.js` | Annavaram Satyanarayana temple |
| `sabarimalaAi.js` | Sabarimala, Pamba, 18 steps trek |
| `globalAi.js` | All other hubs (Varanasi, Puri, Kedarnath, etc.) |

</details>

---

## 🗺️ Map & Navigation System

<details>
<summary><b>How Navigation Works</b></summary>

```
User clicks map / marker popup
         │
         ▼
    reverseGeocode(lat, lng)
    ┌──────────────────────────┐
    │ 1. Client cache (0ms)    │
    │ 2. Backend proxy (27ms)  │
    │ 3. Nominatim (1-3 sec)   │
    └──────────┬───────────────┘
               ▼
    startNavigation(coords, name, mode)
         │
         ▼
    fetchRoadRoute([from, to], mode, sector)
    ┌──────────────────────────┐
    │ 1. Backend /api/route    │
    │    (OSRM + 5-min cache)  │
    │ 2. Direct OSRM fallback  │
    │ 3. Straight-line fallback│
    └──────────┬───────────────┘
               ▼
    RouteRenderer draws the path on map
    NavigationPanel shows turn-by-turn steps
```

</details>

<details>
<summary><b>Hub Registry (Coordinates)</b></summary>

All 12 hub coordinates are stored in `GisMap.jsx → hubRegistry`:

```javascript
const hubRegistry = {
   tirupati:       [13.6288, 79.4192],
   vijayawada:     [16.5175, 80.6816],
   srisailam:      [16.0868, 78.8670],
   simhachalam:    [17.7667, 83.2517],
   annavaram:      [17.2830, 82.4080],
   sabarimala:     [9.4350, 77.0750],
   madurai:        [9.9195, 78.1193],
   varanasi_kashi: [25.3109, 83.0107],
   puri:           [19.8050, 85.8182],
   kedarnath:      [30.7352, 79.0669],
   badrinath:      [30.7433, 79.4938],
   rameswaram:     [9.2881, 79.3174],
};
```

</details>

### Adding a New Hub

1.  Add coordinates to `hubRegistry` in `GisMap.jsx`
2.  Add node markers in the `useEffect` node setup block
3.  Add sacred waypoints in `server/routes/navigationRoutes.js`
4.  Create a hub-specific AI module in `src/services/`
5.  Add the hub to `templeKnowledge.js`

---

## 🔑 Environment Variables

<details>
<summary><b>Frontend Environment Variables (`/.env`)</b></summary>

```env
VITE_GROQ_API_KEY=gsk_...          # Groq AI API key
VITE_GEMINI_API_KEY=AI...          # Google Gemini API key
VITE_API_URL=http://localhost:5000  # Backend URL
```

</details>

<details>
<summary><b>Backend Environment Variables (`/server/.env`)</b></summary>

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=Darshanam_AI
DB_PASSWORD=your_password
DB_PORT=5432
PORT=5000
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AI...
```

</details>

---

## 🌐 Deployment

### Vercel (Frontend)

bash

Copy

bash

Copy

```bash
npm run build# Deploy dist/ folder to Vercel# vercel.json already configured
```

### Backend

-   Deploy `server/` to any Node.js host (Railway, Render, AWS, etc.)
-   Ensure PostgreSQL is accessible
-   Set all environment variables

### Docker (Future)

dockerfile

Copy

dockerfile

Copy

```dockerfile
# Dockerfile not yet created — use manual deployment for now
```

---

## 🔧 Troubleshooting

| Issue | Solution |
| --- | --- |
| Map tiles not loading | Check internet connection; Google Maps tiles require online access |
| “GPS not available” | Enable location permissions in browser; use HTTPS in production |
| AI chat not responding | Verify `GROQ_API_KEY` in `.env`; check backend is running on port 5000 |
| Backend crashes on start | Run `node server/initDb.js` to initialize database tables |
| Navigation shows “N/A” | OSRM public server may be rate-limited; backend proxy caches and retries |
| Geocode shows “Detecting…” | Nominatim may be slow; backend cache warms up after first request |
| Build warnings about chunk size | Normal — `GeoVisionScanner` includes TensorFlow.js; use code splitting |
| SSE stream disconnects | Backend auto-reconnects every 60s; check server logs |

---

<details>
<summary><b>Emergency Helpline Numbers</b></summary>

| Service | Number |
|---|---|
| National Emergency | 112 |
| Police | 100 |
| Ambulance | 108 |
| Fire | 101 |
| TTD Helpdesk (Tirupati) | 0877-2277777 |
| Sabarimala Control Room | 04735-202036 |
| Kashi Vishwanath Helpline | 0542-2392629 |

</details>

---

> **Darshanam AI** — *Bridging ancient devotion with modern intelligence*  
> Built with 🙏 for every pilgrim