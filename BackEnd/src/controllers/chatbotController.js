const { chatWithGemini } = require('../services/chatbotService');
const Analysis = require('../models/analysisModel');


const chat = async (req, res) => {
  try {
    const { message, analysisId } = req.body;
    const userId = req.user?.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let context = {};
    if (analysisId && userId) {
      const analysis = await Analysis.findOne({ _id: analysisId, userId });
      if (analysis) {
        context = {
          disease: analysis.prediction?.disease,
          isHealthy: analysis.prediction?.isHealthy,
          confidence: analysis.prediction?.confidence,
          careInstructions: analysis.careInstructions,
        };
      }
    }

    const result = await chatWithGemini(message, context);

    if (result.success) {
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } else {
      res.status(500).json({
        status: 'error',
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to process chat request',
      details: error.message,
    });
  }
};

module.exports = {
  chat,
};

