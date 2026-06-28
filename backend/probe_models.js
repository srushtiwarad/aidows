const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function probeModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const models = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.0-pro', 'gemini-2.0-flash', 'gemini-2.0-flash-exp'];
  
  for (const name of models) {
    console.log(`Probing ${name}...`);
    const model = genAI.getGenerativeModel({ model: name });
    try {
      await model.generateContent('hi');
      console.log(`  SUCCESS: ${name}`);
    } catch (e) {
      console.log(`  FAILED: ${name} - ${e.message}`);
    }
  }
}

probeModels();
