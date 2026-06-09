const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Listen to console events
  page.on('pageerror', err => {
     console.log('--- PAGE ERROR ---');
     console.log(err.toString());
  });
  page.on('console', msg => {
     if(msg.type() === 'error') {
         console.log('--- CONSOLE ERROR ---');
         console.log(msg.text());
     }
  });

  try {
     console.log("Navigating to http://localhost:5175/ ...");
     await page.goto('http://localhost:5175/', { waitUntil: 'domcontentloaded', timeout: 5000 });
     console.log("DOM loaded. Waiting 3 seconds for React to throw...");
     await new Promise(r => setTimeout(r, 3000));
  } catch (e) {
     console.log("Navigation issue:", e.message);
     await new Promise(r => setTimeout(r, 3000)); // wait anyway for errors
  } finally {
     await browser.close();
  }
})();
