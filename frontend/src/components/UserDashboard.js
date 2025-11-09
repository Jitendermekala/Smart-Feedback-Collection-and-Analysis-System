import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './UserDashboard.css';

function UserDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [formData, setFormData] = useState({ category: 'product', message: '', rating: 0 });
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [success, setSuccess] = useState(false);
  const [sentiment, setSentiment] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/user-login');
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    loadFeedbacks(parsedUser.id);
    const params = new URLSearchParams(location.search);
    if (params.get('loginSuccess') === 'true') {
      showNotification('Successfully logged in!', 'success');
      navigate('/user-dashboard', { replace: true });
    }
  }, [navigate, location]);

  const loadFeedbacks = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/feedback/user/${userId}`);
      setFeedbacks(response.data);
    } catch (err) {
      console.error('Failed to load feedbacks', err);
    }
  };

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.rating === 0) {
      showNotification('Please select a rating', 'error');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/feedback/user', {
        ...formData,
        user_id: user.id,
      });
      setSentiment(response.data.sentiment || 'neutral');
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({ category: 'product', message: '', rating: 0 });
        loadFeedbacks(user.id);
      }, 3000);
    } catch (err) {
      showNotification('Failed to submit feedback', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  if (success) {
    return (
      <div className="dashboard-success">
        <div className="success-box">
          <div className="success-icon">
            <svg className="check-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2>Thank You!</h2>
          <p>Your feedback has been submitted successfully</p>
          <div
            className={`sentiment-tag ${
              sentiment === 'positive'
                ? 'sentiment-positive'
                : sentiment === 'negative'
                ? 'sentiment-negative'
                : 'sentiment-neutral'
            }`}
          >
            Sentiment: {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
          </div>
          <p className="return-text">Returning to dashboard...</p>
        </div>
      </div>
    );
  }

  if (showHistory) {
    return (
      <div className="dashboard-container">
        {notification.show && (
          <div
            className={`notification toast-center ${
              notification.type === 'success' ? 'success' : 'error'
            }`}
          >
            {notification.message}
          </div>
        )}
        <div className="dashboard-header">
          <button onClick={() => setShowHistory(false)} className="back-btn">
            ← Back to Dashboard
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
        <div className="dashboard-content">
          <h2>Your Feedback History</h2>
          {feedbacks.length === 0 ? (
            <p className="no-feedback">No feedback yet</p>
          ) : (
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Message</th>
                  <th>Rating</th>
                  <th>Sentiment</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map((fb) => (
                  <tr key={fb.id}>
                    <td>{fb.id}</td>
                    <td>{fb.category}</td>
                    <td>{fb.message}</td>
                    <td>
                      <span style={{ color: "#fbbf24" }}>
                        {"★".repeat(Number(fb.rating) || 0)}
                      </span>
                      <span style={{ color: "#c4c4c4" }}>
                        {"★".repeat(5 - (Number(fb.rating) || 0))}
                      </span>
                    </td>
                    <td>{fb.sentiment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {notification.show && (
        <div
          className={`notification toast-center ${
            notification.type === 'success' ? 'success' : 'error'
          }`}
        >
          {notification.message}
        </div>
      )}

      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user.name}!</h1>
          <p>Submit your feedback below</p>
        </div>
        <div className="header-buttons">
          <button onClick={() => setShowHistory(true)} className="history-btn">
            History
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="form-container">
        <div className="form-box">
          <h2>Submit New Feedback</h2>
          <form onSubmit={handleSubmit}>
            <label>Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="product">Product</option>
              <option value="service">Service</option>
              <option value="support">Support</option>
              <option value="general">General</option>
            </select>

            <label>Message</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Share your feedback..."
              required
            />

            <label>Rating</label>
            <div className="rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className={`star ${star <= formData.rating ? 'active' : ''}`}
                >
                  ★
                </button>
              ))}
            </div>
            {formData.rating === 0 ? (
              <p className="rating-warning">Please select a rating</p>
            ) : (
              <p className="rating-info">Current rating: {formData.rating} stars</p>
            )}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
