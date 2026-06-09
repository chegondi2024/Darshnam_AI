const axios = require('axios');

async function test() {
  try {
    const response = await axios.post('http://localhost:5000/api/ai/smart-fill', {
      prompt: '3 people for Tirupati next Friday',
      sector: 'tirupati'
    });
    console.log('Success:', response.data);
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

test();
