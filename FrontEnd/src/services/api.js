const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

/**
 * API service for making HTTP requests to the backend
 */

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to get headers
const getHeaders = (includeAuth = false, contentType = 'application/json') => {
  const headers = {
    'Content-Type': contentType,
  };
  
  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['x-auth-token'] = token;
    }
  }
  
  return headers;
};

// API functions
export const api = {
  // Auth endpoints
  async signup(userData) {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.msg || error.message || 'Signup failed');
    }
    
    return response.json();
  },

  async login(credentials) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.msg || error.message || 'Login failed');
    }
    
    return response.json();
  },

  // Plant analysis endpoints
  async analyzePlant(imageFile) {
    const formData = new FormData();
    formData.append('file', imageFile);

    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['x-auth-token'] = token;
    }

    const response = await fetch(`${API_URL}/plant/analyze`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Analysis failed');
    }

    return response.json();
  },

  async getHistory(page = 1, limit = 10) {
    const response = await fetch(
      `${API_URL}/plant/history?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(true),
      }
      
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to fetch history');
    }
    
    return response.json();
  },

  async getAnalysisById(id) {
    const response = await fetch(`${API_URL}/plant/analysis/${id}`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to fetch analysis');
    }

    return response.json();
  },

  // User profile endpoints
  async getUserProfile() {
    const response = await fetch(`${API_URL}/users/profile`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to fetch profile');
    }

    return response.json();
  },

  async updateUserProfile(userData) {
    const response = await fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to update profile');
    }

    return response.json();
  },

  // Model management endpoints
  async getModelInfo() {
    const response = await fetch(`${API_URL}/model/info`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model info');
    }

    return response.json();
  },

  async getModelVersions() {
    const response = await fetch(`${API_URL}/model/versions`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model versions');
    }

    return response.json();
  },

  async trainModel(params) {
    const response = await fetch(`${API_URL}/model/train`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to train model');
    }

    return response.json();
  },

  async switchModelVersion(version) {
    const response = await fetch(`${API_URL}/model/switch`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ version }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to switch model version');
    }

    return response.json();
  },

  // Admin endpoints
  async getDashboardStats() {
    const response = await fetch(`${API_URL}/admin/dashboard/stats`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get dashboard stats');
    }

    return response.json();
  },

  async getAllUsers(page = 1, limit = 10) {
    const response = await fetch(
      `${API_URL}/admin/users?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(true),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get users');
    }

    return response.json();
  },

  async getAllAnalyses(page = 1, limit = 10) {
    const response = await fetch(
      `${API_URL}/admin/analyses?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders(true),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get analyses');
    }

    return response.json();
  },

  async getModelAnalytics() {
    const response = await fetch(`${API_URL}/admin/models/analytics`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model analytics');
    }

    return response.json();
  },

  async updateDefaultModel(version) {
    const response = await fetch(`${API_URL}/admin/models/default`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ version }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update default model');
    }

    return response.json();
  },

  async getSystemSettings() {
    const response = await fetch(`${API_URL}/admin/settings`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get system settings');
    }

    return response.json();
  },

  // Chatbot endpoints
  async chatWithBot(message, analysisId = null) {
    const response = await fetch(`${API_URL}/chatbot/chat`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ message, analysisId }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to chat');
    }

    return response.json();
  },

  // Model preference endpoints
  async getUserModelPreference() {
    const response = await fetch(`${API_URL}/model/preference`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model preference');
    }

    return response.json();
  },

  // Dataset management endpoints (admin only)
  async getDatasetImages(category = null, page = 1, limit = 20) {
    const url = new URL(`${API_URL}/admin/dataset/images`);
    url.searchParams.append('page', page);
    url.searchParams.append('limit', limit);
    if (category) url.searchParams.append('category', category);

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to get dataset images');
    }

    return response.json();
  },

  async addImageToDataset(file, category, source = 'manual') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('source', source);

    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['x-auth-token'] = token;
    }

    const response = await fetch(`${API_URL}/admin/dataset/images`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to add image');
    }

    return response.json();
  },

  async deleteImageFromDataset(imageId) {
    const response = await fetch(`${API_URL}/admin/dataset/images/${imageId}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to delete image');
    }

    return response.json();
  },

  async getDatasetCategories() {
    const response = await fetch(`${API_URL}/admin/dataset/categories`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to get categories');
    }

    return response.json();
  },

  async trainNewModel(params) {
    const response = await fetch(`${API_URL}/admin/dataset/train`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to start training');
    }

    return response.json();
  },

  async getTrainingStatus() {
    const response = await fetch(`${API_URL}/admin/dataset/train/status`, {
      method: 'GET',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || error.message || 'Failed to get training status');
    }

    return response.json();
  },

  // Model name endpoints
  async getAllModelNames() {
    const response = await fetch(`${API_URL}/model/names`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model names');
    }

    return response.json();
  },

  async getModelNameByVersion(version) {
    const response = await fetch(`${API_URL}/model/names/version/${version}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model name');
    }

    return response.json();
  },

  async getModelByName(name) {
    const response = await fetch(`${API_URL}/model/names/name/${name}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to get model by name');
    }

    return response.json();
  },

  async createOrUpdateModelName(version, name, description = '') {
    const response = await fetch(`${API_URL}/model/names`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify({ version, name, description }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to save model name');
    }

    return response.json();
  },

  async deleteModelName(id) {
    const response = await fetch(`${API_URL}/model/names/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete model name');
    }

    return response.json();
  },
};

export default api;

