import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { MessageCircle } from 'lucide-react';
import Chatbot from './Chatbot';
import './ChatbotButton.css';

const ChatbotButton = () => {
  const [showChatbot, setShowChatbot] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (!isAuthenticated) return null;

  return (
    <>
      {!showChatbot && (
        <button
          className="chatbot-floating-btn"
          onClick={() => setShowChatbot(true)}
          title="Ask AI Assistant"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {showChatbot && (
        <div className="chatbot-overlay-global" onClick={() => setShowChatbot(false)}>
          <div className="chatbot-wrapper-global" onClick={(e) => e.stopPropagation()}>
            <Chatbot onClose={() => setShowChatbot(false)} />
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotButton;

