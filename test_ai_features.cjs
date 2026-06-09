const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/ai';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

async function testTempleHistorian() {
  console.log(`\n${colors.cyan}═══ TESTING TEMPLE HISTORIAN ═══${colors.reset}`);
  try {
    const response = await axios.post(`${BASE_URL}/temple-history`, {
      hub: 'Tirupati Balaji',
      lang: 'English'
    });
    
    if (response.data.ok) {
      console.log(`${colors.green}✅ Temple Historian WORKING${colors.reset}`);
      console.log(`   Title: ${response.data.data.title}`);
      console.log(`   History Length: ${response.data.data.history?.length || 0} chars`);
      return true;
    } else {
      console.log(`${colors.red}❌ Temple Historian FAILED${colors.reset}`);
      console.log(response.data);
      return false;
    }
  } catch (err) {
    console.log(`${colors.red}❌ Temple Historian ERROR${colors.reset}`);
    console.log(`   ${err.message}`);
    return false;
  }
}

async function testBhogAdvisor() {
  console.log(`\n${colors.cyan}═══ TESTING BHOG ADVISOR ═══${colors.reset}`);
  try {
    const response = await axios.post(`${BASE_URL}/bhog-advisor`, {
      hub: 'Tirupati Balaji',
      lang: 'English'
    });
    
    if (response.data.ok) {
      console.log(`${colors.green}✅ Bhog Advisor WORKING${colors.reset}`);
      console.log(`   Main Prasadam: ${response.data.data.main_prasadam}`);
      console.log(`   Offerings Count: ${response.data.data.offerings?.length || 0}`);
      console.log(`   Sacred Tip: ${response.data.data.sacred_tip?.substring(0, 50)}...`);
      return true;
    } else {
      console.log(`${colors.red}❌ Bhog Advisor FAILED${colors.reset}`);
      console.log(response.data);
      return false;
    }
  } catch (err) {
    console.log(`${colors.red}❌ Bhog Advisor ERROR${colors.reset}`);
    console.log(`   ${err.message}`);
    return false;
  }
}

async function testDatabaseCaching() {
  console.log(`\n${colors.cyan}═══ TESTING DATABASE CACHING ═══${colors.reset}`);
  try {
    // First call - should hit AI
    console.log(`   1st Call (AI Generation):`, new Date().toISOString());
    const start1 = Date.now();
    const response1 = await axios.post(`${BASE_URL}/temple-history`, {
      hub: 'Sabarimala Temple',
      lang: 'English'
    });
    const time1 = Date.now() - start1;
    
    // Second call - should hit database cache
    console.log(`   2nd Call (DB Cache):`, new Date().toISOString());
    const start2 = Date.now();
    const response2 = await axios.post(`${BASE_URL}/temple-history`, {
      hub: 'Sabarimala Temple',
      lang: 'English'
    });
    const time2 = Date.now() - start2;
    
    if (response1.data.data.title === response2.data.data.title && time2 < time1) {
      console.log(`${colors.green}✅ Caching WORKING${colors.reset}`);
      console.log(`   AI Call: ${time1}ms | Cache Call: ${time2}ms | Speedup: ${(time1/time2).toFixed(1)}x`);
      return true;
    } else {
      console.log(`${colors.yellow}⚠️  Caching may not be working as expected${colors.reset}`);
      console.log(`   AI Call: ${time1}ms | Cache Call: ${time2}ms`);
      return false;
    }
  } catch (err) {
    console.log(`${colors.red}❌ Caching Test ERROR${colors.reset}`);
    console.log(`   ${err.message}`);
    return false;
  }
}

async function runAllTests() {
  console.log(`${colors.cyan}╔════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║  DARSHANAM AI BACKEND FEATURE TESTS    ║${colors.reset}`);
  console.log(`${colors.cyan}╚════════════════════════════════════════╝${colors.reset}`);
  console.log(`Base URL: ${BASE_URL}`);
  
  const results = [];
  results.push(await testTempleHistorian());
  results.push(await testBhogAdvisor());
  results.push(await testDatabaseCaching());
  
  console.log(`\n${colors.cyan}═══ TEST SUMMARY ═══${colors.reset}`);
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  if (passed === total) {
    console.log(`${colors.green}✅ ALL TESTS PASSED (${passed}/${total})${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️  ${passed}/${total} tests passed${colors.reset}`);
  }
  
  process.exit(passed === total ? 0 : 1);
}

runAllTests().catch(err => {
  console.error(colors.red + 'Fatal Error:' + colors.reset, err.message);
  process.exit(1);
});
