(async ()=>{
  try{
    const scrapers = require('../scrapers');
    console.log('Starting scrape test for tirupati...');
    const res = await scrapers.scrapeSector('tirupati');
    console.log('SCRAPE RESULT:', JSON.stringify(res, null, 2));
    process.exit(0);
  }catch(e){
    console.error('SCRAPE ERROR:', e && e.message);
    process.exit(1);
  }
})();
