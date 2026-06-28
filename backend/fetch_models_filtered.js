const https = require('https');
require('dotenv').config();

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    const json = JSON.parse(data);
    const models = json.models.map(m => ({
      name: m.name,
      methods: m.supportedGenerationMethods
    })).filter(m => m.methods.includes('generateContent'));
    console.log(JSON.stringify(models, null, 2));
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
