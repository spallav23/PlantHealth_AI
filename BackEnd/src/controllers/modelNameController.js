const ModelName = require('../models/modelNameModel');


const getAllModelNames = async (req, res) => {
  try {
    const modelNames = await ModelName.find().sort({ date: -1 });
    res.status(200).json({
      status: 'success',
      data: modelNames,
    });
  } catch (error) {
    console.error('Error getting model names:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get model names',
      details: error.message,
    });
  }
};

const getModelNameByVersion = async (req, res) => {
  try {
    const { version } = req.params;
    const modelName = await ModelName.findOne({ version });
    
    if (!modelName) {
      return res.status(404).json({
        status: 'error',
        message: 'Model name not found',
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: modelName,
    });
  } catch (error) {
    console.error('Error getting model name:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get model name',
      details: error.message,
    });
  }
};

const getModelByName = async (req, res) => {
  try {
    const { name } = req.params;
    const modelName = await ModelName.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    
    if (!modelName) {
      return res.status(404).json({
        status: 'error',
        message: 'Model name not found',
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: modelName,
    });
  } catch (error) {
    console.error('Error getting model by name:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get model by name',
      details: error.message,
    });
  }
};

const createOrUpdateModelName = async (req, res) => {
  try {
    const { version, name, description } = req.body;
    const userId = req.user.id;

    if (!version || !name) {
      return res.status(400).json({
        status: 'error',
        message: 'Version and name are required',
      });
    }

    const modelName = await ModelName.findOneAndUpdate(
      { version },
      {
        version,
        name,
        description: description || '',
        createdBy: userId,
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      status: 'success',
      message: 'Model name saved',
      data: modelName,
    });
  } catch (error) {
    console.error('Error creating/updating model name:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to save model name',
      details: error.message,
    });
  }
};

const deleteModelName = async (req, res) => {
  try {
    const { id } = req.params;
    await ModelName.findByIdAndDelete(id);
    
    res.status(200).json({
      status: 'success',
      message: 'Model name deleted',
    });
  } catch (error) {
    console.error('Error deleting model name:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete model name',
      details: error.message,
    });
  }
};

module.exports = {
  getAllModelNames,
  getModelNameByVersion,
  getModelByName,
  createOrUpdateModelName,
  deleteModelName,
};

