const axios = require('axios');
const config = require('../config');

const callPredictionService = async (formData) => {
  try {
    const response = await axios.post(
      `${config.predictionApiUrl}/predict`,
      formData,
      {
        headers: {
          ...formData.getHeaders(), 
        },
        timeout: 30000, 
      }
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error from prediction service:', error.response.data);
      throw new Error(error.response.data.message || 'Prediction service error');
    } else if (error.request) {
      console.error('No response from prediction service:', error.message);
      throw new Error('Prediction service is not available. Please try again later.');
    } else {
      console.error('Error calling prediction service:', error.message);
      throw new Error('Could not get a prediction from the Python service.');
    }
  }
};

const trainModel = async (trainingParams) => {
  try {
    const response = await axios.post(
      `${config.predictionApiUrl}/train`,
      trainingParams,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // Short timeout since training starts in background
      }
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error('Error from training service:', error.response.data);
      throw new Error(error.response.data.message || 'Training service error');
    }
    throw new Error('Could not start training.');
  }
};

const getTrainingStatus = async () => {
  try {
    const response = await axios.get(
      `${config.predictionApiUrl}/train/status`,
      {
        timeout: 5000,
      }
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to get training status');
    }
    throw new Error('Could not get training status.');
  }
};

const getModelInfo = async () => {
  try {
    const response = await axios.get(`${config.predictionApiUrl}/model/info`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to get model info');
    }
    throw new Error('Could not get model information.');
  }
};

const listModelVersions = async () => {
  try {
    const response = await axios.get(`${config.predictionApiUrl}/model/versions`);
    console.log(response.data);
    
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to list model versions');
    }
    throw new Error('Could not list model versions.');
  }
};

const switchModelVersion = async (version) => {
  try {
    const response = await axios.post(
      `${config.predictionApiUrl}/model/switch`,
      { version },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to switch model version');
    }
    throw new Error('Could not switch model version.');
  }
};

module.exports = {
  callPredictionService,
  trainModel,
  getTrainingStatus,
  getModelInfo,
  listModelVersions,
  switchModelVersion,
};
