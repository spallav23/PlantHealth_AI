import React from 'react';
import { Link } from 'react-router-dom';
import { Upload, Brain, Heart, TrendingUp, Shield, Zap, CheckCircle } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            AI-Powered Plant Health
            <span className="gradient-text"> Analysis</span>
          </h1>
          <p className="hero-description">
            Get instant, accurate diagnoses for your plants using advanced machine learning.
            Upload a photo and receive detailed care instructions in seconds.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary btn-large">
              Get Started Free
            </Link>
            <Link to="/login" className="btn btn-secondary btn-large">
              Sign In
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Analyses</span>
            </div>
            <div className="stat">
              <span className="stat-number">99%</span>
              <span className="stat-label">Accuracy</span>
            </div>
            <div className="stat">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Available</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <div className="card-glow"></div>
            <Upload size={48} className="card-icon" />
            <h3>Upload Image</h3>
            <p>Snap a clear photo of your plant</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">Three simple steps to healthier plants</p>
          <div className="steps">
            <div className="step">
              <div className="step-icon">
                <Upload size={32} />
              </div>
              <h3>1. Upload Photo</h3>
              <p>Take a clear picture of the affected leaf or plant area</p>
            </div>
            <div className="step">
              <div className="step-icon">
                <Brain size={32} />
              </div>
              <h3>2. AI Analysis</h3>
              <p>Our advanced AI model analyzes the image against thousands of disease patterns</p>
            </div>
            <div className="step">
              <div className="step-icon">
                <Heart size={32} />
              </div>
              <h3>3. Get Results</h3>
              <p>Receive instant diagnosis with detailed treatment and care instructions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <Zap className="feature-icon" />
              <h3>Lightning Fast</h3>
              <p>Get results in seconds, not hours. Our optimized AI delivers instant diagnoses.</p>
            </div>
            <div className="feature-card">
              <Shield className="feature-icon" />
              <h3>Highly Accurate</h3>
              <p>Trained on thousands of plant images with 99%+ accuracy in disease detection.</p>
            </div>
            <div className="feature-card">
              <TrendingUp className="feature-icon" />
              <h3>Actionable Insights</h3>
              <p>Don't just get a diagnosis - receive step-by-step treatment and prevention guides.</p>
            </div>
            <div className="feature-card">
              <CheckCircle className="feature-icon" />
              <h3>Track History</h3>
              <p>Monitor your plant's health over time with detailed analysis history.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to Keep Your Plants Healthy?</h2>
            <p>Join thousands of users who trust our AI for plant health analysis</p>
            <Link to="/signup" className="btn btn-primary btn-large">
              Start Free Analysis
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
