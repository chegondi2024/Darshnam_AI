const fetch = require('node-fetch');

(async () => {
  try {
    const response = await fetch('http://localhost:5000/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        skipLocal: true,
        prompt: `What are the approximate GPS coordinates for "VQC-1 entrance in Tirupati"? 
        Return ONLY a JSON array with [latitude, longitude]. Do not include any markdown or text.`
      })
    });
    const result = await response.json();
    console.log(result);
  } catch(e) {
    console.error(e);
  }
})();
