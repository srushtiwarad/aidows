const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testFlashLatest() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
  try {
    const result = await model.generateContent('Say hello');
    console.log('Result:', result.response.text());
  } catch (e) {
    console.error('Error with gemini-flash-latest:', e.message);
  }
}

testFlashLatest();
