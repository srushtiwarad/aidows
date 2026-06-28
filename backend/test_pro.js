const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testPro() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
  try {
    const result = await model.generateContent('Say hello');
    console.log('Result:', result.response.text());
  } catch (e) {
    console.error('Error with gemini-1.0-pro:', e.message);
  }
}

testPro();
