require('dotenv').config();
const axios = require('axios');

async function run() {
  const key = process.env.SAMBANOVA_API_KEY || process.env.VITE_SAMBANOVA_API_KEY;
  if (!key) {
    console.error('No SambaNova key found in environment');
    process.exit(2);
  }

  try {
    const resp = await axios.post('https://api.sambanova.ai/v1/chat/completions', {
      messages: [
        { role: 'system', content: 'You are a concise assistant.' },
        { role: 'user', content: 'Say hello and return short status.' }
      ],
      model: 'Meta-Llama-3.3-70B-Instruct',
      temperature: 0,
      max_tokens: 30
    }, { headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, timeout: 10000 });

    console.log('status:', resp.status);
    console.log('data:', JSON.stringify(resp.data, null, 2));
  } catch (e) {
    if (e.response) console.error('error status', e.response.status, JSON.stringify(e.response.data));
    else console.error('request error', e.message);
    process.exit(1);
  }
}

run();
