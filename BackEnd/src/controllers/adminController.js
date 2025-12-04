const User = require('../models/userModel');
const Analysis = require('../models/analysisModel');
const { getModelInfo, listModelVersions, switchModelVersion } = require('../services/predictionService');
const ModelName = require('../models/modelNameModel');
const fs = require('fs');
const path = require('path');
const { log } = require('console');


const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAnalyses = await Analysis.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
        const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentAnalyses = await Analysis.countDocuments({ date: { $gte: sevenDaysAgo } });
    const healthyCount = await Analysis.countDocuments({ 'prediction.isHealthy': true });
    const unhealthyCount = await Analysis.countDocuments({ 'prediction.isHealthy': false });
    const topDiseases = await Analysis.aggregate([
      { $match: { 'prediction.isHealthy': false } },
      { $group: { _id: '$prediction.disease', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const analysesByDate = await Analysis.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      stats: {
        totalUsers,
        totalAnalyses,
        totalAdmins,
        recentAnalyses,
        healthyCount,
        unhealthyCount,
      },
      topDiseases,
      analysesByDate,
    });
  } catch (error) {
    console.error('Error getting dashboard stats:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard statistics',
      details: error.message,
    });
  }
};
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.status(200).json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting users:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get users',
      details: error.message,
    });
  }
};
const getAllAnalyses = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const analyses = await Analysis.find()
      .populate('userId', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Analysis.countDocuments();

    res.status(200).json({
      analyses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting analyses:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get analyses',
      details: error.message,
    });
  }
};
const getModelAnalytics = async (req, res) => {
  try {
    let modelInfo, versions;
    
    try {
      modelInfo = await getModelInfo();
    } catch (error) {
      console.error('Error getting model info:', error);
      modelInfo = { currentVersion: 'unknown', modelPath: 'N/A', numClasses: 0 };
    }

    try {
      const versionsResponse = await listModelVersions();
      console.log(versionStrings);
      
      versions = versionsResponse.versions || versionsResponse.data || versionsResponse || [];
    } catch (error) {
      console.error('Error getting model versions:', error);
      versions = [];
    }
    const confidenceStats = await Analysis.aggregate([
      {
        $group: {
          _id: null,
          avgConfidence: { $avg: '$prediction.confidence' },
          minConfidence: { $min: '$prediction.confidence' },
          maxConfidence: { $max: '$prediction.confidence' },
        }
      }
    ]);
    const predictionsByDisease = await Analysis.aggregate([
      {
        $group: {
          _id: '$prediction.disease',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$prediction.confidence' },
        }
      },
      { $sort: { count: -1 } }
    ]);
    const versionStrings = Array.isArray(versions) ? versions.map(v => v.version || v) : [];
    const modelNames = await ModelName.find({ version: { $in: versionStrings } });
    const versionsWithNames = Array.isArray(versions) ? versions.map(version => {
      const versionStr = version.version || version;
      const modelName = modelNames.find(n => n.version === versionStr);
      return {
        ...(typeof version === 'string' ? { version: version } : version),
        name: modelName?.name,
        description: modelName?.description,
      };
    }) : [];

    res.status(200).json({
      currentModel: modelInfo,
      versions: versionsWithNames,
      confidenceStats: confidenceStats[0] || {},
      predictionsByDisease,
    });
  } catch (error) {
    console.error('Error getting model analytics:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get model analytics',
      details: error.message,
    });
  }
};

const updateDefaultModel = async (req, res) => {
  try {
    const { version } = req.body;

    if (!version) {
      return res.status(400).json({
        status: 'error',
        message: 'Version is required',
      });
    }

    const result = await switchModelVersion(version);
    res.status(200).json({
      status: 'success',
      message: 'Default model updated successfully',
      data: result,
    });
  } catch (error) {
    console.error('Error updating default model:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update default model',
      details: error.message,
    });
  }
};

const getSystemSettings = async (req, res) => {
  try {
    const modelInfo = await getModelInfo();
    
    res.status(200).json({
      defaultModel: modelInfo.currentVersion || 'current',
      availableModels: await listModelVersions(),
      systemStatus: 'operational',
    });
  } catch (error) {
    console.error('Error getting system settings:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get system settings',
      details: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllAnalyses,
  getModelAnalytics,
  updateDefaultModel,
  getSystemSettings,
};

