// Simple verifier to POST JSON and print streaming response chunks
const http = require('http');

const data = JSON.stringify({ prompt: process.argv.slice(2).join(' ') || 'hello mock', context: '' });
const opts = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/ai/stream?force_mock=true',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(opts, (res) => {
  console.log('STATUS', res.statusCode);
  res.setEncoding('utf8');
  res.on('data', (chunk) => {
    process.stdout.write(chunk);
  });
  res.on('end', () => {
    console.log('\n--- stream ended ---');
  });
});

req.on('error', (e) => console.error('Request error', e));
req.write(data);
req.end();
