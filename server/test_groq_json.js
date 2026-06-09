const axios = require('axios');
require('dotenv').config();

async function test() {
    const lang = 'Telugu';
    const deity = 'Lord Venkateswara';
    const length = 'Medium';
    const experience = 'Generate a custom prayer';
    const hub = 'temple';
    const tone = 'Devotional';
    
    const systemMsg = `
   You are a "Sacred Poet". Generate a custom, spiritually elevating ${length} prayer / arti dedicated to ${deity}.
   User Experience context: "${experience}"
   
   CRITICAL INSTRUCTION: You MUST write the prayer in the following language: ${lang}
   Style: ${tone}, soulful, peaceful, and traditionally Indian (Vedic/Spiritual tone).
   Include transliteration and meaning if the language is not English.
   
   Return JSON in this format EXACTLY:
   { 
      "memory": "The full prayer/arti text here in ${lang}. Include transliteration and meaning on separate lines if applicable.", 
      "title": "Sacred Reflection at ${hub}" 
   }
   Return ONLY valid JSON.
   `;

    try {
        const r = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
             messages: [{ role: 'system', content: systemMsg }],
             model: 'llama-3.3-70b-versatile',
             temperature: 0.7
        }, { headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } });
        
        const c = r.data.choices[0].message.content;
        console.log("Raw output:\n", c);
        const m = c.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(m ? m[0] : c);
        console.log("Parsed output:\n", parsed);
    } catch (e) {
        console.error("Error:", e);
    }
}
test();
