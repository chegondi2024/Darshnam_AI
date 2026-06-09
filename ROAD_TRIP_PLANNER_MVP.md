# AI Road Trip Planner — MVP

Goal: Build a lightweight, demonstrable MVP that plans multi-day road trips with route, fuel estimates, hotel suggestions, food stops, photo spots, safety info, and basic cost estimates.

Scope (MVP):
- Input: natural language trip request (text or voice)
  - Example: "3-day trip from Hyderabad to Araku under ₹10,000"
- Output: structured plan containing
  - Day-wise route (Google Maps / OpenRouteService links)
  - Fuel estimate (km, fuel liters, cost)
  - 1 suggested hotel per night (name + link)
  - 3 food stop suggestions along route
  - 3 best photo spots / viewpoints per day
  - Safety notes (accident-prone segments, police stations, fuel stations)
  - Estimated total cost breakdown

Success metrics:
- Time to produce plan < 6s for simple requests
- Plan contains at least route + fuel + hotel + 1 safety note

Tech choices (MVP):
- Frontend: existing React app (`src/components/VoiceController.jsx`, `AiChatbot.jsx`) to collect input and show plan
- Backend: Node/Express (server/) to orchestrate external APIs and LLM calls
- Maps/routing: OpenRouteService or Mapbox Directions API (free tier) for route + distance
- POI: Foursquare / OpenStreetMap Overpass for hotels/food/photo spots
- Fuel prices: simple config per state or scrape API; estimate using distance and vehicle consumption (default 35 km/l for bike, 15 km/l for car)
- LLM: OpenAI/Anthropic/GPTs for parsing requests, summarizing plan, and generating human-friendly explanations

MVP API endpoints (server):
- POST `/api/trip/plan` — body: { origin, destination, days, budget, vehicleType }
  - returns: { itinerary: [days], totalDistance, fuelEstimate, costEstimate, pois }
- GET `/api/trip/poi?lat=..&lon=..&type=hotel|food|photo` — proxy to POI provider

Frontend components (small additions):
- `TripPlanner` modal: simple form (text or voice) + results view
- Reuse `VoiceController` to accept voice input and populate the form
- Results card: day-by-day expandable plan with action buttons (Open route, Save, Share)

LLM Prompt flow (example):
1. Parse NL input -> structured params (origin, dest, days, budget, vehicle)
2. Call routing API -> distance, travel time per leg
3. For each leg query POI API for hotels/food/photo spots
4. Call LLM to assemble descriptions and safety notes

Minimum viable interactions
- Text flow: user types a request -> click Plan -> show results
- Voice flow: user speaks request -> transcribe -> auto-plan -> show results

Acceptance criteria
- End-to-end plan produced for sample query: "2-day bike trip near Vizag under ₹5000"
- Playbook produced with day-wise route and cost estimate
- UI shows clickable route link (opens maps provider)

Milestones & tasks (suggested issues):
1. Backend routing integration (OpenRouteService)
2. POI integration (OpenStreetMap Overpass or Foursquare)
3. Basic cost/fuel estimator logic
4. LLM prompt templates and orchestration
5. Frontend TripPlanner UI + wiring to `/api/trip/plan`
6. Voice input integration via `VoiceController` (optional first pass: text only)
7. Tests & example queries

Optional enhancements (post-MVP)
- Scenic-route mode, pothole/toll prediction
- EV charging station support
- Booking integrations (hotels, rentals)
- Monetization hooks: affiliate links for hotels/rentals, local ads

Quick start checklist for implementation
- [ ] Add server endpoint `/api/trip/plan` scaffold
- [ ] Wire OpenRouteService with a test route
- [ ] Implement simple fuel/cost estimator util in `server/utils/fuel.js`
- [ ] Add frontend `TripPlanner` component and form
- [ ] Connect UI to endpoint and render results
- [ ] Add voice trigger via `VoiceController` to populate request

Owner: assign to repo maintainer to pick up tasks and open issues.
