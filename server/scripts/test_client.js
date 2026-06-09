(async ()=>{
  try{
    const { fetchWithRateLimit } = require('../scrapeClient');
    const url = 'https://ttdseva.org/tirupati-crowd-today-darshan-timings-queue-tirumala/';
    console.log('Fetching:', url);
    const html = await fetchWithRateLimit(url, { timeout: 10000, retries: 2 });
    console.log('Length:', html && html.length);
    process.exit(0);
  }catch(e){ console.error('FETCH ERR:', e && e.message); process.exit(1);} })();
