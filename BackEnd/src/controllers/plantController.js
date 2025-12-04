const { callPredictionService } = require('../services/predictionService');
const { generateCareInstructions } = require('../services/careInstructionsService');
const Analysis = require('../models/analysisModel');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');


const analyzePlant = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided.' });
  }

  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const formData = new FormData();
    formData.append('file', req.file.buffer, { filename: req.file.originalname });

    const predictionResponse = await callPredictionService(formData);

    if (predictionResponse.status !== 'success') {
      return res.status(500).json({ error: 'Prediction service error', details: predictionResponse.message });
    }

    const predictionData = predictionResponse.data;
    
    const careInstructions = generateCareInstructions(
      predictionData.disease,
      predictionData.isHealthy,
      predictionData.confidence
    );

    const context = {
      disease: predictionData.disease,
      confidence: predictionData.confidence,
      isHealthy: predictionData.isHealthy,
      timestamp: new Date().toISOString(),
      imageMetadata: {
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    };
    const imageUrl = await saveImage(req.file, userId);

    let analysisRecord = null;
    if (userId) {
      analysisRecord = new Analysis({
        userId,
        imageUrl,
        prediction: {
          disease: predictionData.disease,
          confidence: predictionData.confidence,
          isHealthy: predictionData.isHealthy,
          classIndex: predictionData.class_index,
        },
        careInstructions,
        suggestions: generateSuggestions(predictionData),
        context,
      });

      await analysisRecord.save();
    }

    res.status(200).json({
      status: 'success',
      data: {
        disease: predictionData.disease,
        confidence: predictionData.confidence,
        isHealthy: predictionData.isHealthy,
        careInstructions,
        suggestions: generateSuggestions(predictionData),
        analysisId: analysisRecord?._id,
      },
    });

  } catch (error) {
    console.error('Error during plant analysis:', error.message);

    res.status(500).json({ error: 'Failed to analyze the image.', details: error.message });
  }
};
const getHistory = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const analyses = await Analysis.find({ userId })
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    const total = await Analysis.countDocuments({ userId });

    res.status(200).json({
      status: 'success',
      data: {
        analyses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching history:', error.message);
    res.status(500).json({ error: 'Failed to fetch history', details: error.message });
  }
};
const getAnalysisById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const analysis = await Analysis.findOne({ _id: id, userId });
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.status(200).json({
      status: 'success',
      data: analysis,
    });
  } catch (error) {
    console.error('Error fetching analysis:', error.message);
    res.status(500).json({ error: 'Failed to fetch analysis', details: error.message });
  }
};
const saveImage = async (file, userId) => {
  const uploadsDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const timestamp = Date.now();
  const ext = path.extname(file.originalname) || '.jpg';
  const filename = `${timestamp}_${file.originalname}`;
  const filepath = path.join(uploadsDir, filename);

  fs.writeFileSync(filepath, file.buffer);

  return `/uploads/${filename}`;
};

const generateSuggestions = (predictionData) => {
  if (predictionData.isHealthy) {
    return 'Your plant appears to be healthy! Continue with regular care and monitoring.';
  } else {
    return `Your plant shows signs of ${predictionData.disease}. Please follow the care instructions provided.`;
  }
};

module.exports = {
  analyzePlant,
  getHistory,
  getAnalysisById,
};
