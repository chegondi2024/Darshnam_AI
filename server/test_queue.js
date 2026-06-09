const fetch = require('node-fetch');

(async () => {
  try {
    const response = await fetch('http://localhost:5000/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        skipLocal: true,
        prompt: `You are the "Sacred Flow Navigator". Provide a detailed indoor/outdoor navigation layout for tirupati. 
        Focus on: Main Queue Path, Water Points (Jala), Toilets, Prasadam Counters, and Exit Routes.
        Return ONLY JSON:
        {
          "overview": "Summary of campus layout",
          "queue_path": "Step-by-step description of the queue flow",
          "waypoints": [
             { "type": "Water/Toilet/Exit/Prasadam", "location": "Exact spot", "distance_from_entry": "meters" }
          ],
          "crowd_hotspots": ["Area A", "Area B"],
          "insider_shortcut": "Advice on moving faster between sections"
        }`
      })
    });
    const result = await response.json();
    console.log(JSON.stringify(result, null, 2));
  } catch(e) {
    console.error(e);
  }
})();
