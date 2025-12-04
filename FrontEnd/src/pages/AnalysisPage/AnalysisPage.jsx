import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../../services/api';
import { Upload, X, Sparkles, CheckCircle, AlertCircle, Loader, Send, MessageCircle } from 'lucide-react';
import MarkdownMessage from '../../components/MarkdownMessage';
import './AnalysisPage.css';

const AnalysisPage = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024,
  });

  const handleClear = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setChatMessages([]);
    setChatInput('');
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading || !result?.analysisId) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const response = await api.chatWithBot(userMessage, result.analysisId);
      if (response.status === 'success') {
        setChatMessages((prev) => [
          ...prev,
          { role: 'bot', content: response.message },
        ]);
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (error) {
      setChatMessages((prev) => [
        ...prev,
        { role: 'bot', content: `Sorry, I encountered an error: ${error.message}` },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await api.analyzePlant(file);
      
      if (response.status === 'success' && response.data) {
        const data = response.data;
        const careTips = data.careInstructions
          ? data.careInstructions.split('\n').filter(line => line.trim())
          : [];
        
        setResult({
          disease: data.disease,
          confidence: data.confidence,
          isHealthy: data.isHealthy,
          careTips: careTips.length > 0 ? careTips : ['No specific care instructions available.'],
          suggestions: data.suggestions || '',
          analysisId: data.analysisId,
        });
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      setError(err.message || 'An unknown error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="analysis-page">
      <div className="analysis-header">
        <h1>Plant Health Analysis</h1>
        <p>Upload an image to get instant AI-powered diagnosis</p>
      </div>

      <div className="analysis-container">
        <div className="analysis-upload-section">
          {!previewUrl ? (
            <div
              {...getRootProps()}
              className={`upload-zone ${isDragActive ? 'active' : ''}`}
            >
              <input {...getInputProps()} />
              <Upload size={64} className="upload-icon" />
              <h3>{isDragActive ? 'Drop the image here' : 'Drag & drop your image'}</h3>
              <p>or click to browse</p>
              <span className="upload-hint">PNG, JPG, or WEBP. Max 5MB</span>
            </div>
          ) : (
            <div className="preview-container">
              <div className="preview-image-wrapper">
                <img src={previewUrl} alt="Plant preview" className="preview-image" />
                <button onClick={handleClear} className="clear-btn" disabled={isLoading}>
                  <X size={20} />
                </button>
              </div>
              <button
                onClick={handleAnalyze}
                className="btn btn-primary btn-large"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader className="spinning" size={20} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Analyze Plant
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <div className="analysis-results-section">
          {isLoading && (
            <div className="loading-state">
              <Loader className="spinning" size={48} />
              <h3>Analyzing your plant...</h3>
              <p>This may take a few moments</p>
            </div>
          )}

          {error && (
            <div className="error-state">
              <AlertCircle size={48} className="error-icon" />
              <h3>Analysis Failed</h3>
              <p>{error}</p>
              <button onClick={handleClear} className="btn btn-secondary">
                Try Again
              </button>
            </div>
          )}

          {result && (
            <div className="result-card">
              <div className={`result-header ${result.isHealthy ? 'healthy' : 'diseased'}`}>
                <div className="result-status-icon">
                  {result.isHealthy ? (
                    <CheckCircle size={32} />
                  ) : (
                    <AlertCircle size={32} />
                  )}
                </div>
                <div className="result-title">
                  <h2>{result.disease}</h2>
                  <span className="result-confidence">
                    {result.confidence}% Confidence
                  </span>
                </div>
              </div>

              <div className="result-body">
                {result.suggestions && (
                  <div className="result-suggestions">
                    <h4>Quick Summary</h4>
                    <p>{result.suggestions}</p>
                  </div>
                )}

                <div className="result-care">
                  <h4>Care Recommendations</h4>
                  <ul className="care-list">
                    {result.careTips.map((tip, index) => (
                      <li key={index}>
                        <CheckCircle size={18} />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {!isLoading && !error && !result && (
            <div className="empty-state">
              <Upload size={64} className="empty-icon" />
              <h3>Your analysis results will appear here</h3>
              <p>Upload an image to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Section for Analysis Result */}
      {result && (
        <div className="analysis-chat-section">
          <div className="chat-header">
            <MessageCircle size={20} />
            <h3>Ask about this analysis</h3>
          </div>
          <div className="chat-messages">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.role}`}>
                <div className="message-content">
                  {msg.role === 'bot' ? (
                    <MarkdownMessage content={msg.content} />
                  ) : (
                    <p>{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="chat-message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="chat-input-container">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleChatSend();
                }
              }}
              placeholder="Ask about this analysis..."
              className="chat-input"
              disabled={chatLoading}
            />
            <button
              onClick={handleChatSend}
              className="chat-send-btn"
              disabled={chatLoading || !chatInput.trim()}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPage;
