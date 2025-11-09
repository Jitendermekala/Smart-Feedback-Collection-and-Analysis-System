import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-content">
        <div className="home-header">
          <h1>Feedback Collection and Management System</h1>
          <p>Share your thoughts, help us improve</p>
        </div>

        <div className="card-grid">
          <div className="home-card green-card">
            <div className="icon-circle green">
              <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414
                   a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h2>Guest Feedback</h2>
            <p>Share your feedback without creating an account</p>
            <button onClick={() => navigate('/guest-feedback')} className="btn green-btn">
              Submit Feedback
            </button>
          </div>

          <div className="home-card blue-card">
            <div className="icon-circle blue">
              <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7
                   7 0 00-7-7z" />
              </svg>
            </div>
            <h2>User Login</h2>
            <p>Login to track your feedback and view the history</p>
            <button onClick={() => navigate('/user-login')} className="btn blue-btn">
              Login
            </button>
            <p className="small-text">
              Don’t have an account?{' '}
              <button onClick={() => navigate('/user-register')} className="link-btn">
                Register here
              </button>
            </p>
          </div>

          <div className="home-card purple-card">
            <div className="icon-circle purple">
              <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955
                   11.955 0 0112 2.944a11.955 11.955 0 01-8.618
                   3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29
                   9 11.622 5.176-1.332 9-6.03 9-11.622
                   0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2>Admin Login</h2>
            <p>Access admin dashboard to manage the feedbacks</p>
            <button onClick={() => navigate('/admin-login')} className="btn purple-btn">
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
