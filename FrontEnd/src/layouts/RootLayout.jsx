import React from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import ChatbotButton from '../components/ChatbotButton';

const RootLayout = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="app-container">
      <Navbar />
      <main className="content">
        <Outlet />
      </main>
      {isAuthenticated && <ChatbotButton />}
    </div>
  );
};

export default RootLayout;
