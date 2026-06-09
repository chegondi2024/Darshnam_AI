const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    const req = mod.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(download(res.headers.location, dest));
      }
      if (res.statusCode !== 200) return reject(new Error('Request Failed. Status Code: ' + res.statusCode));
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(() => resolve(dest)));
      file.on('error', (err) => reject(err));
    });
    req.on('error', reject);
  });
}

async function main() {
  const listPath = path.join(__dirname, 'prayer_audio_urls.json');
  if (!fs.existsSync(listPath)) {
    console.error('Missing prayer_audio_urls.json - please add URLs to download. See scripts/prayer_audio_urls.json.example');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(listPath, 'utf8'));
  if (!Array.isArray(data) || data.length === 0) {
    console.error('No URLs found in', listPath);
    process.exit(1);
  }

  const outDir = path.join(__dirname, '..', 'public', 'audio');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  for (const item of data) {
    try {
      if (!item || !item.url) continue;
      const url = item.url;
      const filename = item.filename || path.basename(new URL(url).pathname) || `audio_${Date.now()}.mp3`;
      const dest = path.join(outDir, filename);
      console.log('Downloading', url, '→', dest);
      await download(url, dest);
      console.log('Saved', dest);
    } catch (e) {
      console.error('Failed to download', item && item.url, e.message || e);
    }
  }
  console.log('Done');
}

if (require.main === module) main();
