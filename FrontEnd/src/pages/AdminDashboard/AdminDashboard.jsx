import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  LayoutDashboard,
  Users,
  FileText,
  Brain,
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Settings,
  RefreshCw,
  Database,
  Upload,
  Trash2,
  Play,
  Tag,
  Edit
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './AdminDashboard.css';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const AdminDashboard = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [modelAnalytics, setModelAnalytics] = useState(null);
  const [modelVersions, setModelVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState('');
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [datasetImages, setDatasetImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [uploading, setUploading] = useState(false);
  const [training, setTraining] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState(null);
  const [trainingStatusInterval, setTrainingStatusInterval] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadCategory, setUploadCategory] = useState('');
  const [trainParams, setTrainParams] = useState({
    epochs: 10,
    batch_size: 32,
    learning_rate: 0.001,
    validation_split: 0.2,
  });
  const [modelNames, setModelNames] = useState([]);
  const [showNameModal, setShowNameModal] = useState(false);
  const [editingVersion, setEditingVersion] = useState(null);
  const [modelNameForm, setModelNameForm] = useState({ name: '', description: '' });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated, user, navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, analyticsData, versionsData, categoriesData, namesData] = await Promise.all([
        api.getDashboardStats(),
        api.getModelAnalytics(),
        api.getModelVersions().catch(() => ({ versions: [] })),
        api.getDatasetCategories().catch(() => ({ data: { categories: [], counts: [] } })),
        api.getAllModelNames().catch(() => ({ data: [] }))
      ]);
      setStats(statsData);
      setModelAnalytics(analyticsData);
      const versions = versionsData.versions || versionsData.data?.versions || [];
      setModelVersions(versions);
      setCategories(categoriesData.data?.categories || []);
      setModelNames(namesData.data || []);
      if (analyticsData?.currentModel?.data.current_version) {
        console.log(analyticsData.currentModel?.data.current_version);
        setSelectedVersion(analyticsData.currentModel.data.current_version);
      } else if (versions.length > 0) {
        console.log(versions[0]);
        setSelectedVersion(versions[0]?.version || versions[0]);
      }
      if (activeTab === 'dataset') {
        loadDatasetImages();
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      alert('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDefaultModel = async () => {
    if (!selectedVersion) {
      alert('Please select a model version');
      return;
    }
    try {
      setUpdating(true);
      await api.updateDefaultModel(selectedVersion);
      alert('Default model updated successfully!');
      loadDashboardData();
    } catch (error) {
      console.error('Error updating model:', error);
      alert('Failed to update model: ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  const loadDatasetImages = async () => {
    try {
      const response = await api.getDatasetImages(selectedCategory || null, 1, 50);
      setDatasetImages(response.data?.images || []);
    } catch (error) {
      console.error('Error loading dataset images:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'dataset') {
      loadDatasetImages();
    }
  }, [activeTab, selectedCategory]);

  const handleUploadImage = async () => {
    if (!uploadFile || !uploadCategory) {
      alert('Please select a file and category');
      return;
    }
    try {
      setUploading(true);
      await api.addImageToDataset(uploadFile, uploadCategory, 'manual');
      alert('Image added successfully!');
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadCategory('');
      loadDatasetImages();
      loadDashboardData();
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    try {
      await api.deleteImageFromDataset(imageId);
      alert('Image deleted successfully!');
      loadDatasetImages();
      loadDashboardData();
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('Failed to delete image: ' + error.message);
    }
  };

  const handleTrainModel = async () => {
    if (!confirm('This will start training a new model. This may take a while. Continue?')) return;
    try {
      setTraining(true);
      const response = await api.trainNewModel(trainParams);
      setTrainingStatus({ is_training: true, progress: 'Starting training...' });
      alert('Model training started in background! Check the status below.');
      
      // Start polling for training status
      startTrainingStatusPolling();
    } catch (error) {
      console.error('Error training model:', error);
      alert('Failed to start training: ' + error.message);
      setTraining(false);
    }
  };

  const startTrainingStatusPolling = () => {
    // Clear any existing interval
    if (trainingStatusInterval) {
      clearInterval(trainingStatusInterval);
    }

    // Poll every 3 seconds
    const interval = setInterval(async () => {
      try {
        const status = await api.getTrainingStatus();
        setTrainingStatus(status.data);
        
        // Stop polling if training is complete or failed
        if (!status.data.is_training) {
          clearInterval(interval);
          setTrainingStatusInterval(null);
          setTraining(false);
          if (status.data.result) {
            alert('Training completed successfully!');
            loadDashboardData(); // Refresh dashboard
          } else if (status.data.error) {
            alert('Training failed: ' + status.data.error);
          }
        }
      } catch (error) {
        console.error('Error getting training status:', error);
      }
    }, 3000);

    setTrainingStatusInterval(interval);
  };

  // Cleanup interval on unmount
  React.useEffect(() => {
    return () => {
      if (trainingStatusInterval) {
        clearInterval(trainingStatusInterval);
      }
    };
  }, [trainingStatusInterval]);

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="spinner"></div>
      </div>
    );
  }

  const chartData = stats?.analysesByDate?.map(item => ({
    date: item._id,
    analyses: item.count
  })) || [];

  const topDiseasesData = stats?.topDiseases?.map(item => ({
    name: item._id,
    value: item.count
  })) || [];

  const predictionsByDisease = modelAnalytics?.predictionsByDisease?.slice(0, 10) || [];

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h1 className="admin-title">
            <LayoutDashboard size={32} />
            Admin Dashboard
          </h1>
          <p className="admin-subtitle">Manage your plant health analysis system</p>
        </div>
        <button onClick={loadDashboardData} className="btn btn-secondary" disabled={loading}>
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`admin-tab ${activeTab === 'models' ? 'active' : ''}`}
          onClick={() => setActiveTab('models')}
        >
          Model Management
        </button>
        <button
          className={`admin-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
        <button
          className={`admin-tab ${activeTab === 'dataset' ? 'active' : ''}`}
          onClick={() => setActiveTab('dataset')}
        >
          <Database size={18} />
          Dataset
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="admin-content">
          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                <Users size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Total Users</p>
                <p className="stat-value">{stats?.stats?.totalUsers || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                <FileText size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Total Analyses</p>
                <p className="stat-value">{stats?.stats?.totalAnalyses || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                <Activity size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Recent (7 days)</p>
                <p className="stat-value">{stats?.stats?.recentAnalyses || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                <CheckCircle size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Healthy Plants</p>
                <p className="stat-value">{stats?.stats?.healthyCount || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                <AlertCircle size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Diseased Plants</p>
                <p className="stat-value">{stats?.stats?.unhealthyCount || 0}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                <Users size={24} />
              </div>
              <div className="stat-content">
                <p className="stat-label">Admins</p>
                <p className="stat-value">{stats?.stats?.totalAdmins || 0}</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="charts-grid">
            <div className="chart-card">
              <h3 className="chart-title">Analyses Over Time (Last 30 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="analyses" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3 className="chart-title">Top 5 Diseases</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topDiseasesData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {topDiseasesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'models' && (
        <div className="admin-content">
          <div className="model-management">
            <div className="card">
              <h2 className="section-title">
                <Brain size={24} />
                Model Management
              </h2>

              <div className="model-info">
                <h3>Current Model</h3>
                <div className="model-details">
                  <p><strong>Version:</strong> {modelAnalytics?.currentModel?.data.current_version || 'N/A'}</p>
                  <p><strong>Path:</strong> {modelAnalytics?.currentModel?.data.model_path || 'N/A'}</p>
                  <p><strong>Labels:</strong> {modelAnalytics?.currentModel?.data.num_classes || 'N/A'} classes</p>
                </div>
              </div>

              <div className="model-switch">
                <h3>Change Default Model</h3>
                <div className="model-select-group">
                  <select
                    className="input"
                    value={selectedVersion}
                    onChange={(e) => setSelectedVersion(e.target.value)}
                  >
                    <option value="">Select a version</option>
                    {modelVersions.map((version) => {
                      const versionStr = version.version || version;
                      const displayName = version.name ? `${version.name} (${versionStr})` : versionStr;
                      return (
                        <option key={versionStr} value={versionStr}>
                          {displayName}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    onClick={handleUpdateDefaultModel}
                    className="btn btn-primary"
                    disabled={updating || !selectedVersion}
                  >
                    {updating ? 'Updating...' : 'Update Default Model'}
                  </button>
                </div>
              </div>

              <div className="model-versions">
                <h3>Available Versions</h3>
                <div className="versions-list">
                  {modelVersions.length > 0 ? (
                    modelVersions.map((version) => {
                      const versionStr = version.version || version;
                      const modelName = modelNames.find(n => n.version === versionStr);
                      return (
                        <div key={versionStr} className="version-item">
                          <div className="version-info">
                            <span className="version-id">{versionStr}</span>
                            {modelName && (
                              <span className="version-name">{modelName.name}</span>
                            )}
                          </div>
                          <div className="version-actions">
                            {versionStr === selectedVersion && (
                              <span className="badge badge-success">Current</span>
                            )}
                            <button
                              onClick={() => {
                                setEditingVersion(versionStr);
                                setModelNameForm({
                                  name: modelName?.name || '',
                                  description: modelName?.description || ''
                                });
                                setShowNameModal(true);
                              }}
                              className="btn-icon"
                              title="Edit name"
                            >
                              <Tag size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-secondary">No versions available</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="admin-content">
          <div className="analytics-grid">
            <div className="chart-card">
              <h3 className="chart-title">Predictions by Disease</h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={predictionsByDisease}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#10b981" />
                  <Bar dataKey="avgConfidence" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="section-title">Model Performance</h3>
              <div className="performance-stats">
                <div className="performance-item">
                  <span className="performance-label">Average Confidence:</span>
                  <span className="performance-value">
                    {modelAnalytics?.confidenceStats?.avgConfidence
                      ? (modelAnalytics.confidenceStats.avgConfidence).toFixed(2) + '%'
                      : 'N/A'}
                  </span>
                </div>
                <div className="performance-item">
                  <span className="performance-label">Min Confidence:</span>
                  <span className="performance-value">
                    {modelAnalytics?.confidenceStats?.minConfidence
                      ? (modelAnalytics.confidenceStats.minConfidence ).toFixed(2) + '%'
                      : 'N/A'}
                  </span>
                </div>
                <div className="performance-item">
                  <span className="performance-label">Max Confidence:</span>
                  <span className="performance-value">
                    {modelAnalytics?.confidenceStats?.maxConfidence
                      ? (modelAnalytics.confidenceStats.maxConfidence).toFixed(2) + '%'
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'dataset' && (
        <div className="admin-content">
          <div className="dataset-header">
            <h2 className="section-title">
              <Database size={24} />
              Dataset Management
            </h2>
            <div className="dataset-actions">
              <select
                className="input"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ width: '200px' }}
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button onClick={() => setShowUploadModal(true)} className="btn btn-primary">
                <Upload size={18} />
                Add Image
              </button>
            </div>
          </div>

          <div className="dataset-stats">
            {categories.map((cat) => {
              const count = datasetImages.filter(img => img.category === cat).length;
              return (
                <div key={cat} className="category-stat">
                  <span className="category-name">{cat}</span>
                  <span className="category-count">{count} images</span>
                </div>
              );
            })}
          </div>

          <div className="dataset-grid">
            {datasetImages.map((image) => (
              <div key={image._id} className="dataset-image-card">
                <img
                  src={`http://localhost:5001/${image.filepath}`}
                  alt={image.filename}
                  onError={(e) => {
                    e.target.src = 'https://placehold.co/300x300/ccc/ffffff?text=Image+Not+Found';
                  }}
                />
                <div className="image-info">
                  <p className="image-category">{image.category}</p>
                  <p className="image-filename">{image.filename}</p>
                  <button
                    onClick={() => handleDeleteImage(image._id)}
                    className="btn btn-danger btn-sm"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {datasetImages.length === 0 && (
            <div className="empty-state">
              <Database size={64} className="empty-icon" />
              <h3>No images in dataset</h3>
              <p>Upload images to start building your training dataset</p>
            </div>
          )}

          <div className="train-section">
            <h3 className="section-title">
              <Play size={24} />
              Train New Model
            </h3>
            <div className="train-form">
              <div className="form-group">
                <label className="label">Epochs</label>
                <input
                  type="number"
                  className="input"
                  value={trainParams.epochs}
                  onChange={(e) => setTrainParams({ ...trainParams, epochs: parseInt(e.target.value) })}
                  min="1"
                />
              </div>
              <div className="form-group">
                <label className="label">Batch Size</label>
                <input
                  type="number"
                  className="input"
                  value={trainParams.batch_size}
                  onChange={(e) => setTrainParams({ ...trainParams, batch_size: parseInt(e.target.value) })}
                  min="1"
                />
              </div>
              <div className="form-group">
                <label className="label">Learning Rate</label>
                <input
                  type="number"
                  step="0.0001"
                  className="input"
                  value={trainParams.learning_rate}
                  onChange={(e) => setTrainParams({ ...trainParams, learning_rate: parseFloat(e.target.value) })}
                  min="0.0001"
                />
              </div>
              <div className="form-group">
                <label className="label">Validation Split</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={trainParams.validation_split}
                  onChange={(e) => setTrainParams({ ...trainParams, validation_split: parseFloat(e.target.value) })}
                  min="0.1"
                  max="0.5"
                />
              </div>
              <button
                onClick={handleTrainModel}
                className="btn btn-primary"
                disabled={training || (trainingStatus?.is_training)}
              >
                {(training || trainingStatus?.is_training) ? 'Training...' : 'Start Training'}
              </button>
              
              {trainingStatus && (
                <div className="training-status" style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                  <h4>Training Status</h4>
                  <p><strong>Status:</strong> {trainingStatus.is_training ? 'In Progress' : (trainingStatus.error ? 'Failed' : 'Completed')}</p>
                  {trainingStatus.progress && <p><strong>Progress:</strong> {trainingStatus.progress}</p>}
                  {trainingStatus.error && <p style={{ color: 'var(--error)' }}><strong>Error:</strong> {trainingStatus.error}</p>}
                  {trainingStatus.result && (
                    <div>
                      <p><strong>Result:</strong></p>
                      <ul>
                        <li>Model Version: {trainingStatus.result.model_version}</li>
                        <li>Final Accuracy: {(trainingStatus.result.final_accuracy * 100).toFixed(2)}%</li>
                        <li>Validation Accuracy: {(trainingStatus.result.final_val_accuracy * 100).toFixed(2)}%</li>
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Upload Image to Dataset</h3>
            <div className="form-group">
              <label className="label">Category</label>
              <input
                type="text"
                className="input"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                placeholder="e.g., Tomato_healthy"
              />
            </div>
            <div className="form-group">
              <label className="label">Image File</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setUploadFile(e.target.files[0])}
                className="input"
              />
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowUploadModal(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleUploadImage} className="btn btn-primary" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showNameModal && (
        <div className="modal-overlay" onClick={() => {
          setShowNameModal(false);
          setEditingVersion(null);
          setModelNameForm({ name: '', description: '' });
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Name Model Version</h3>
            <div className="form-group">
              <label className="label">Version</label>
              <input
                type="text"
                className="input"
                value={editingVersion || ''}
                disabled
              />
            </div>
            <div className="form-group">
              <label className="label">Name</label>
              <input
                type="text"
                className="input"
                value={modelNameForm.name}
                onChange={(e) => setModelNameForm({ ...modelNameForm, name: e.target.value })}
                placeholder="e.g., Production v2.0"
              />
            </div>
            <div className="form-group">
              <label className="label">Description</label>
              <textarea
                className="input"
                value={modelNameForm.description}
                onChange={(e) => setModelNameForm({ ...modelNameForm, description: e.target.value })}
                placeholder="Optional description..."
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowNameModal(false);
                  setEditingVersion(null);
                  setModelNameForm({ name: '', description: '' });
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await api.createOrUpdateModelName(
                      editingVersion,
                      modelNameForm.name,
                      modelNameForm.description
                    );
                    alert('Model name saved!');
                    setShowNameModal(false);
                    setEditingVersion(null);
                    setModelNameForm({ name: '', description: '' });
                    loadDashboardData();
                  } catch (error) {
                    alert('Failed to save: ' + error.message);
                  }
                }}
                className="btn btn-primary"
                disabled={!modelNameForm.name.trim()}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

