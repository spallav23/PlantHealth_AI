const {
  trainModel,
  getModelInfo,
  listModelVersions,
  switchModelVersion,
} = require('../services/predictionService');
const UserSettings = require('../models/userSettingsModel');
const ModelName = require('../models/modelNameModel');

const train = async (req, res) => {
  try {
    const { epochs, batch_size, learning_rate, validation_split, model_version } = req.body;

    const result = await trainModel({
      epochs: epochs || 10,
      batch_size: batch_size || 32,
      learning_rate: learning_rate || 0.001,
      validation_split: validation_split || 0.2,
      model_version: model_version || null,
    });

    res.status(200).json({
      status: 'success',
      message: 'Model training initiated',
      data: result,
    });
  } catch (error) {
    console.error('Error training model:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to train model',
      details: error.message,
    });
  }
};

const getInfo = async (req, res) => {
  try {
    const info = await getModelInfo();
    
    if (info.data?.current_version) {
      try {
        const modelName = await ModelName.findOne({ version: info.data.current_version });
        if (modelName) {
          info.data.model_name = modelName.name;
          info.data.model_description = modelName.description;
        }
      } catch (err) {
      }
    }
    
    res.status(200).json(info);
  } catch (error) {
    console.error('Error getting model info:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get model information',
      details: error.message,
    });
  }
};
const getVersions = async (req, res) => {
  try {
    const versionsResponse = await listModelVersions();
    const versions = versionsResponse.versions || versionsResponse.data || versionsResponse || [];
    const versionStrings = versions.map(v => v.version || v);
    const modelNames = await ModelName.find({ version: { $in: versionStrings } });
    const versionsWithNames = versions.map(version => {
      const versionStr = version.version || version;
      const modelName = modelNames.find(n => n.version === versionStr);
      return {
        ...(typeof version === 'string' ? { version: version } : version),
        name: modelName?.name,
        description: modelName?.description,
      };
    });
    
    res.status(200).json({
      status: 'success',
      versions: Array.isArray(versionsWithNames) ? versionsWithNames : [],
    });
  } catch (error) {
    console.error('Error listing model versions:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to list model versions',
      details: error.message,
      versions: [],
    });
  }
};
const switchVersion = async (req, res) => {
  try {
    const { version } = req.body;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === 'admin';

    if (!version) {
      return res.status(400).json({
        status: 'error',
        message: 'Version is required',
      });
    }

    if (isAdmin) {
      const result = await switchModelVersion(version);
      res.status(200).json({
        status: 'success',
        message: 'Default model version updated',
        data: result,
      });
    } else {
      await UserSettings.findOneAndUpdate(
        { userId },
        { preferredModelVersion: version },
        { upsert: true, new: true }
      );
      res.status(200).json({
        status: 'success',
        message: 'Preferred model version saved',
        data: { version },
      });
    }
  } catch (error) {
    console.error('Error switching model version:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to switch model version',
      details: error.message,
    });
  }
};

const getUserModelPreference = async (req, res) => {
  try {
    const userId = req.user.id;
    const settings = await UserSettings.findOne({ userId });
    
    res.status(200).json({
      status: 'success',
      data: {
        preferredModelVersion: settings?.preferredModelVersion || 'current',
      },
    });
  } catch (error) {
    console.error('Error getting user model preference:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user model preference',
      details: error.message,
    });
  }
};

module.exports = {
  train,
  getInfo,
  getVersions,
  switchVersion,
  getUserModelPreference,
};
