(async ()=>{
  try{
    const cheerio = require('cheerio');
    const { fetchWithRateLimit } = require('../scrapeClient');
    const url = 'https://ttdseva.org/tirupati-crowd-today-darshan-timings-queue-tirumala/';
    const html = await fetchWithRateLimit(url, { timeout: 10000 });
    console.log('HTML length', html && html.length);
    const $ = cheerio.load(html);
    const darshanSelector = 'span:contains("hrs"), td:contains("hrs"), .darshan-wait-time';
    let darshanVal=null;
    $(darshanSelector).each((i, el) => {
      const txt = $(el).text();
      const m = txt.replace(/,/g,'').match(/(\d{1,4})(?=\s*(?:h|hr|hrs|hour|hours|m|mins|min|minutes|wait|queue|waiting)?)/i);
      if (m && !darshanVal) darshanVal = parseInt(m[1],10);
    });
    console.log('selector darshanVal', darshanVal);
    // fallback: keyword nodes
    const nodes = [];
    $('*').each((i, el) => { try{ const txt=$(el).text().trim(); if(!txt) return; const low=txt.toLowerCase(); if(['darshan','wait','queue','waiting','hrs','hours'].some(k=>low.includes(k))) nodes.push({el, text: txt}); }catch(e){} });
    console.log('keyword nodes count', nodes.length);
    const extractNumberFromText = (text)=>{ if(!text) return null; const m=text.replace(/,/g,'').match(/(\d{1,4})(?=\s*(?:h|hr|hrs|hour|hours|m|mins|min|minutes|wait|queue|waiting)?)/i); if(m) return parseInt(m[1],10); const digits=text.match(/(\d{1,4})/); return digits?parseInt(digits[1],10):null };
    const nearby = nodes.map(n=>{ return { text: n.text, num: extractNumberFromText(n.text)} }).filter(Boolean).slice(0,10);
    console.log('nearby nodes sample', nearby.slice(0,10));
    process.exit(0);
  }catch(e){ console.error(e && e.message); process.exit(1);} })();
