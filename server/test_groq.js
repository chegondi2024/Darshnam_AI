require('dotenv').config();
const axios = require('axios');

async function testGroq(key, name) {
  try {
    const resp = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are a concise assistant.' },
        { role: 'user', content: 'Say hello and return short status.' }
      ],
      max_tokens: 30,
      temperature: 0.3
    }, { headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, timeout: 10000 });
    console.log(`${name} SUCCESS:`, resp.status, JSON.stringify(resp.data.choices[0].message));
  } catch (e) {
    if (e.response) {
      console.error(`${name} FAILED: status`, e.response.status, JSON.stringify(e.response.data));
    } else {
      console.error(`${name} FAILED: error`, e.message);
    }
  }
}

async function run() {
  console.log('Testing GROQ_API_KEY from environment...');
  const key1 = process.env.GROQ_API_KEY;
  const key2 = process.env.GROQ_API_KEY_2;
  const key3 = process.env.GROQ_API_KEY_3;
  
  await testGroq(key1, 'Env Groq Key');
  if (key2) await testGroq(key2, 'Env Groq Key 2');
  if (key3) await testGroq(key3, 'Env Groq Key 3');
}

run();
