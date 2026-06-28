const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testLite() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
  try {
    const result = await model.generateContent('Say hello');
    console.log('Result:', result.response.text());
  } catch (e) {
    console.error('Error with gemini-2.0-flash-lite:', e.message);
  }
}

testLite();
