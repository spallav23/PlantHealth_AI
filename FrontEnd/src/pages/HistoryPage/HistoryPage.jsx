import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import { History, Search, Filter, CheckCircle, AlertCircle, Calendar, MessageCircle, Send } from 'lucide-react';
import MarkdownMessage from '../../components/MarkdownMessage';
import './HistoryPage.css';

const formatDate = (isoString) => {
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const HistoryPage = () => {
  const [scans, setScans] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [chattingAnalysisId, setChattingAnalysisId] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState({});
  const [chatLoading, setChatLoading] = useState({});
  
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      fetchHistory();
    } else {
      setIsLoading(false);
    }
  }, [token, page]);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.getHistory(page, 10);
      
      if (response.status === 'success' && response.data) {
        setScans(response.data.analyses || []);
        if (response.data.pagination) {
          setTotalPages(response.data.pagination.pages || 1);
        }
      } else {
        setScans(response.analyses || response || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredScans = useMemo(() => {
    return scans
      .filter((scan) => {
        if (filter === 'healthy') return scan.prediction?.isHealthy === true;
        if (filter === 'issue') return scan.prediction?.isHealthy === false;
        return true;
      })
      .filter((scan) => {
        if (!searchTerm) return true;
        const lowerSearch = searchTerm.toLowerCase();
        const disease = scan.prediction?.disease || '';
        return disease.toLowerCase().includes(lowerSearch);
      });
  }, [scans, searchTerm, filter]);

  if (!token) {
    return (
      <div className="history-page">
        <div className="empty-state">
          <History size={64} className="empty-icon" />
          <h3>Please log in to view your history</h3>
          <p>You need to be authenticated to see your plant analysis history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="history-header">
        <div>
          <h1>
            <History size={32} />
            Analysis History
          </h1>
          <p>Review all your previous plant analyses</p>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchHistory} className="btn btn-secondary btn-sm">
            Retry
          </button>
        </div>
      )}

      <div className="history-controls">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'healthy' ? 'active' : ''}`}
            onClick={() => setFilter('healthy')}
          >
            <CheckCircle size={18} />
            Healthy
          </button>
          <button
            className={`filter-btn ${filter === 'issue' ? 'active' : ''}`}
            onClick={() => setFilter('issue')}
          >
            <AlertCircle size={18} />
            Issues
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your history...</p>
        </div>
      ) : (
        <>
          {filteredScans.length > 0 ? (
            <div className="history-grid">
              {filteredScans.map((scan) => (
                <div key={scan._id} className="history-card">
                  <div className="history-card-image">
                    <img
                      src={
                        scan.imageUrl?.startsWith('http')
                          ? scan.imageUrl
                          : `http://localhost:5001${scan.imageUrl}`
                      }
                      alt={scan.prediction?.disease || 'Plant scan'}
                      onError={(e) => {
                        e.target.src =
                          'https://placehold.co/600x400/ccc/ffffff?text=Image+Not+Available';
                      }}
                    />
                    <div
                      className={`history-status-badge ${
                        scan.prediction?.isHealthy ? 'healthy' : 'diseased'
                      }`}
                    >
                      {scan.prediction?.isHealthy ? (
                        <CheckCircle size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      <span>
                        {scan.prediction?.isHealthy ? 'Healthy' : 'Diseased'}
                      </span>
                    </div>
                  </div>
                  <div className="history-card-content">
                    <div className="history-card-date">
                      <Calendar size={16} />
                      {formatDate(scan.date)}
                    </div>
                    <h3 className="history-card-title">
                      {scan.prediction?.disease || 'Unknown'}
                    </h3>
                    {scan.prediction?.confidence && (
                      <div className="history-card-confidence">
                        {scan.prediction.confidence}% Confidence
                      </div>
                    )}
                    {scan.careInstructions && (
                      <p className="history-card-care">
                        {scan.careInstructions.substring(0, 120)}...
                      </p>
                    )}
                    <button
                      onClick={() => setChattingAnalysisId(chattingAnalysisId === scan._id ? null : scan._id)}
                      className="btn btn-secondary btn-sm history-chat-btn"
                    >
                      <MessageCircle size={16} />
                      {chattingAnalysisId === scan._id ? 'Close Chat' : 'Chat about this'}
                    </button>
                    
                    {chattingAnalysisId === scan._id && (
                      <div className="history-chat-section">
                        <div className="history-chat-messages">
                          {(chatMessages[scan._id] || []).map((msg, index) => (
                            <div key={index} className={`history-chat-message ${msg.role}`}>
                              <div className="history-message-content">
                                {msg.role === 'bot' ? (
                                  <MarkdownMessage content={msg.content} />
                                ) : (
                                  <p>{msg.content}</p>
                                )}
                              </div>
                            </div>
                          ))}
                          {chatLoading[scan._id] && (
                            <div className="history-chat-message bot">
                              <div className="history-message-content">
                                <div className="typing-indicator">
                                  <span></span>
                                  <span></span>
                                  <span></span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="history-chat-input-container">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleHistoryChatSend(scan._id);
                              }
                            }}
                            placeholder="Ask about this analysis..."
                            className="history-chat-input"
                            disabled={chatLoading[scan._id]}
                          />
                          <button
                            onClick={() => handleHistoryChatSend(scan._id)}
                            className="history-chat-send-btn"
                            disabled={chatLoading[scan._id] || !chatInput.trim()}
                          >
                            <Send size={18} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <History size={64} className="empty-icon" />
              <h3>No scans found</h3>
              <p>Try adjusting your search or filter settings</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  async function handleHistoryChatSend(analysisId) {
    if (!chatInput.trim() || chatLoading[analysisId]) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => ({
      ...prev,
      [analysisId]: [...(prev[analysisId] || []), { role: 'user', content: userMessage }],
    }));
    setChatLoading((prev) => ({ ...prev, [analysisId]: true }));

    try {
      const response = await api.chatWithBot(userMessage, analysisId);
      if (response.status === 'success') {
        setChatMessages((prev) => ({
          ...prev,
          [analysisId]: [...(prev[analysisId] || []), { role: 'bot', content: response.message }],
        }));
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (error) {
      setChatMessages((prev) => ({
        ...prev,
        [analysisId]: [
          ...(prev[analysisId] || []),
          { role: 'bot', content: `Sorry, I encountered an error: ${error.message}` },
        ],
      }));
    } finally {
      setChatLoading((prev) => ({ ...prev, [analysisId]: false }));
    }
  }
};

export default HistoryPage;
