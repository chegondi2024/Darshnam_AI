// scripts/testEndpoints.js
// Simple script to test backend API endpoints using native fetch (Node 18+)

async function test() {
  try {
    const knowledgeRes = await fetch('http://localhost:5000/api/knowledge/temple?query=TML001');
    const knowledgeData = await knowledgeRes.json();
    console.log('Knowledge endpoint response:', knowledgeData);
  } catch (e) {
    console.error('Error contacting knowledge endpoint:', e);
  }

  try {
    const problemPayload = {
      query: 'lost in crowd',
      sector: 'tirupati'
    };
    const problemRes = await fetch('http://localhost:5000/api/problems/solve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(problemPayload)
    });
    const problemData = await problemRes.json();
    console.log('Problem solve response:', problemData);
  } catch (e) {
    console.error('Error contacting problem solve endpoint:', e);
  }
}

test();
