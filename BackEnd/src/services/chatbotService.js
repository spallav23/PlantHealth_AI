const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');

let genAI;
let model;
try {
  const apiKey = process.env.GEMINI_API_KEY || config.geminiApiKey;
  if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }
} catch (error) {
  console.error('Error initializing Gemini AI:', error);
}

const chatWithGemini = async (message, context = {}) => {
  try {
    if (!genAI || !model) {
      return {
        success: false,
        error: 'Gemini API key not configured. Please set GEMINI_API_KEY in your environment variables.',
      };
    }

    const systemPrompt = `You are a helpful plant health assistant. You help users with plant care, disease diagnosis, and treatment recommendations. 
    
Context about the user's plant analysis:
${context.disease ? `- Disease detected: ${context.disease}` : ''}
${context.isHealthy !== undefined ? `- Plant status: ${context.isHealthy ? 'Healthy' : 'Diseased'}` : ''}
${context.confidence ? `- Confidence: ${context.confidence}%` : ''}
${context.careInstructions ? `- Care instructions: ${context.careInstructions}` : ''}

Provide helpful, accurate, and friendly responses about plant health. If the user asks about a specific disease, provide detailed information about symptoms, causes, and treatment. Keep responses concise and actionable.`;

    const prompt = `${systemPrompt}\n\nUser question: ${message}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      message: text,
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get response from AI',
    };
  }
};

module.exports = {
  chatWithGemini,
};

