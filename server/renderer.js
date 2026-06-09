const fs = require('fs');
// Prefer full puppeteer (bundled Chromium) when installed; otherwise fall back to puppeteer-core
let puppeteer;
try {
  puppeteer = require('puppeteer');
} catch (e) {
  try {
    puppeteer = require('puppeteer-core');
  } catch (e2) {
    puppeteer = null;
  }
}

function detectChromePath() {
  // honor explicit env first
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;

  const candidates = [];
  if (process.platform === 'win32') {
    candidates.push('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
    candidates.push('C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe');
    candidates.push(process.env.LOCALAPPDATA ? `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe` : null);
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    candidates.push(`${process.env.HOME}/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`);
  } else {
    candidates.push('/usr/bin/google-chrome');
    candidates.push('/usr/bin/chromium-browser');
    candidates.push('/usr/bin/chrome');
  }

  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

// Shared browser + page pool for efficiency
let browserPromise = null;
const PAGE_POOL = [];
const MAX_PAGES = 2; // small pool to limit resource usage
let creatingPages = 0;

async function getBrowser() {
  if (!browserPromise) {
    if (!puppeteer) {
      const msg = '[RENDERER] puppeteer not installed. Install with `npm i puppeteer` or set CHROME_PATH for puppeteer-core.';
      console.warn(msg);
      throw new Error(msg);
    }
    const executablePath = detectChromePath();
    const launchOpts = {
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true
    };
    if (executablePath) launchOpts.executablePath = executablePath;

    browserPromise = puppeteer.launch(launchOpts).catch((e) => { browserPromise = null; throw e; });
  }
  return browserPromise;
}

async function acquirePage() {
  const browser = await getBrowser();
  // return an available page if any
  if (PAGE_POOL.length > 0) return PAGE_POOL.pop();

  // create new page if under limit
  if (creatingPages < MAX_PAGES) {
    creatingPages++;
    try {
      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0 Safari/537.36');
      return page;
    } finally {
      creatingPages--;
    }
  }

  // otherwise wait for an available page (simple polling)
  while (PAGE_POOL.length === 0) {
    await new Promise(r => setTimeout(r, 100));
  }
  return PAGE_POOL.pop();
}

async function releasePage(page) {
  try {
    // If pool not full, reuse page, else close it
    if (PAGE_POOL.length < MAX_PAGES) {
      PAGE_POOL.push(page);
    } else {
      try { await page.close(); } catch (e) {}
    }
  } catch (e) {
    try { await page.close(); } catch (e) {}
  }
}

// Render a URL and return full HTML content using pooled pages
async function renderHtml(url, opts = {}) {
  const timeout = opts.timeout || 5000;
  let page = null;
  try {
    page = await acquirePage();
    await page.goto(url, { waitUntil: 'networkidle2', timeout });
    // small wait to allow dynamic counters to update
    await page.waitForTimeout(500);
    const html = await page.content();
    await releasePage(page);
    page = null;
    return html;
  } catch (err) {
    console.warn('[RENDERER] Puppeteer render failed for', url, err && err.message);
    if (page) {
      try { await page.close(); } catch (e) {}
      page = null;
    }
    throw err;
  }
}

// Close browser on process exit
process.on('exit', async () => {
  try {
    const b = await browserPromise;
    if (b) await b.close();
  } catch (e) {}
});

module.exports = { renderHtml };
