const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function run() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // In some versions it is genAI.listModels()
  // In others it is a separate client
  // Let's try the direct fetch if the method is missing
  try {
    const models = await genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }).listModels();
    console.log(models);
  } catch (e) {
    console.log('Error:', e.message);
  }
}
run();
