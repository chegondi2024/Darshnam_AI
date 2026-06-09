const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/ai'; // Assuming backend is on 5000

const routes = [
  { path: '/temple-history', body: { hub: 'Tirupati' } },
  { path: '/crowd-prediction', body: { hub: 'Tirupati', liveStats: {} } },
  { path: '/bhog-advisor', body: { hub: 'Tirupati' } },
  { path: '/panchangam', body: {} },
  { path: '/stotram-advisor', body: {} },
  { path: '/route-planner', body: { duration: '2 days', budget: '5000', temples: ['Tirupati', 'Srisailam'] } },
  { path: '/accessibility-guide', body: { hub: 'Tirupati', userType: 'Elderly' } },
  { path: '/expense-planner', body: { pilgrimsCount: 2, hub: 'Tirupati', budget: 10000, startPoint: 'Hyderabad', duration: '2 days' } },
  { path: '/safety-shield', body: { hub: 'Tirupati' } }
];

async function testRoutes() {
  console.log('--- STARTING BACKEND AI ROUTE VERIFICATION ---');
  for (const route of routes) {
    try {
      console.log(`Testing ${route.path}...`);
      const response = await axios.post(`${BASE_URL}${route.path}`, route.body);
      if (response.data.ok) {
        console.log(`✅ ${route.path} is WORKING.`);
      } else {
        console.log(`❌ ${route.path} returned OK=FALSE:`, response.data);
      }
    } catch (err) {
      console.log(`❌ ${route.path} FAILED:`, err.message);
    }
  }
  console.log('--- VERIFICATION COMPLETE ---');
}

testRoutes();
