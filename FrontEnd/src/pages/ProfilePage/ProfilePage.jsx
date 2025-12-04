import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { User, Mail, Calendar, Edit, Save, X, FileText, CheckCircle, AlertCircle, Settings, Brain } from 'lucide-react';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user: authUser, isAuthenticated } = useSelector((state) => state.auth);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalScans: 0, healthy: 0, issuesFound: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modelVersions, setModelVersions] = useState([]);
  const [selectedModel, setSelectedModel] = useState('current');
  const [loadingModel, setLoadingModel] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadProfile();
      loadModelSettings();
    }
  }, [isAuthenticated]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, historyData] = await Promise.all([
        api.getUserProfile(),
        api.getHistory(1, 1000)
      ]);
      
      setUser(profileData);
      setFormData({ name: profileData.name || '', email: profileData.email || '' });
      
      // Calculate stats from history
      const analyses = historyData.data.analyses || historyData || [];
      const healthy = analyses.filter(a => a.prediction?.isHealthy).length;
      const issuesFound = analyses.filter(a => !a.prediction?.isHealthy).length;
      
      setStats({
        totalScans: analyses.length,
        healthy,
        issuesFound,
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (user) {
      setFormData({ name: user.name || '', email: user.email || '' });
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updatedUser = await api.updateUserProfile(formData);
      setUser(updatedUser);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loadModelSettings = async () => {
    try {
      const [versionsData, preferenceData] = await Promise.all([
        api.getModelVersions().catch(() => ({ versions: [] })),
        api.getUserModelPreference().catch(() => ({ data: { preferredModelVersion: 'current' } })),
      ]);
      const versions = versionsData.versions || versionsData.data?.versions || [];
      setModelVersions(versions);
      setSelectedModel(preferenceData.data?.preferredModelVersion || 'current');
    } catch (error) {
      console.error('Error loading model settings:', error);
      setModelVersions([]);
      setSelectedModel('current');
    }
  };

  const handleModelChange = async (version) => {
    try {
      setLoadingModel(true);
      await api.switchModelVersion(version);
      setSelectedModel(version);
      alert('Model preference updated successfully!');
    } catch (error) {
      console.error('Error updating model:', error);
      alert('Failed to update model preference: ' + error.message);
    } finally {
      setLoadingModel(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="empty-state">
          <User size={64} className="empty-icon" />
          <h3>Profile not found</h3>
        </div>
      </div>
    );
  }

  const healthyPercent = stats.totalScans > 0 
    ? Math.round((stats.healthy / stats.totalScans) * 100) 
    : 0;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          <User size={48} />
        </div>
        <div className="profile-info">
          {isEditing ? (
            <div className="profile-edit-form">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="input"
                placeholder="Full Name"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="Email"
              />
              <div className="profile-actions">
                <button onClick={handleSave} className="btn btn-primary" disabled={saving}>
                  <Save size={18} />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button onClick={handleCancel} className="btn btn-secondary">
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1>{user.name || 'User'}</h1>
              <p className="profile-email">
                <Mail size={18} />
                {user.email}
              </p>
              <p className="profile-date">
                <Calendar size={18} />
                Member since {new Date(user.date).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
              <button onClick={handleEdit} className="btn btn-secondary">
                <Edit size={18} />
                Edit Profile
              </button>
            </>
          )}
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat-card">
          <FileText size={24} className="stat-icon" />
          <div className="stat-content">
            <p className="stat-value">{stats.totalScans}</p>
            <p className="stat-label">Total Analyses</p>
          </div>
        </div>
        <div className="stat-card healthy">
          <CheckCircle size={24} className="stat-icon" />
          <div className="stat-content">
            <p className="stat-value">{stats.healthy}</p>
            <p className="stat-label">Healthy Plants</p>
          </div>
        </div>
        <div className="stat-card issue">
          <AlertCircle size={24} className="stat-icon" />
          <div className="stat-content">
            <p className="stat-value">{stats.issuesFound}</p>
            <p className="stat-label">Issues Found</p>
          </div>
        </div>
      </div>

      <div className="profile-chart">
        <h2>Health Breakdown</h2>
        <div className="chart-container">
          <div className="donut-chart-wrapper">
            <div className="donut-chart" style={{
              background: `conic-gradient(
                var(--success) 0% ${healthyPercent}%,
                var(--danger) ${healthyPercent}% 100%
              )`
            }}>
              <div className="chart-center">
                <strong>{healthyPercent}%</strong>
                <span>Healthy</span>
              </div>
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color healthy"></span>
              <span>Healthy</span>
              <strong>{healthyPercent}%</strong>
            </div>
            <div className="legend-item">
              <span className="legend-color issue"></span>
              <span>Issues</span>
              <strong>{100 - healthyPercent}%</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-settings">
        <h2 className="settings-title">
          <Settings size={24} />
          Settings
        </h2>

        <div className="model-settings-card">
          <h3>
            <Brain size={20} />
            Preferred Model Version
          </h3>
          <p className="settings-description">
            Choose which model version to use for your plant analyses
          </p>
          <div className="model-select-group">
            <select
              className="input"
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              disabled={loadingModel}
            >
              <option value="current">Current (Default)</option>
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
            {loadingModel && <span className="loading-text">Updating...</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
