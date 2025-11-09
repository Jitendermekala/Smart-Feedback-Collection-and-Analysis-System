import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./GuestFeedback.css";

function GuestFeedback() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    category: "product",
    message: "",
    rating: 0,
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sentiment, setSentiment] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.message || formData.rating === 0) {
      setError("Please provide a message and rating.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/feedback/guest",
        formData
      );
      setSentiment(response.data.sentiment || "neutral");
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          category: "product",
          message: "",
          rating: 0,
        });
      }, 3000);
    } catch (err) {
      setError("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="guest-login-container success-screen">
        <div className="login-card success-card">
          <div className="success-icon">✓</div>
          <h2>Thank You!</h2>
          <p>Your feedback has been submitted successfully.</p>
          <div
            className={`sentiment-tag ${
              sentiment === "positive"
                ? "positive"
                : sentiment === "negative"
                ? "negative"
                : "neutral"
            }`}
          >
            Sentiment: {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
          </div>
          <p className="redirect">Returning to form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="guest-login-container">
      <div className="user-login-box">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>

        <div className="login-card">
          <h1>Guest Feedback</h1>
          <p>We value your thoughts! Please share your feedback below.</p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              >
                <option value="product">Product</option>
                <option value="service">Service</option>
                <option value="support">Support</option>
                <option value="general">General</option>
              </select>
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                placeholder="Share your feedback..."
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Rating</label>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="star"
                    onClick={() =>
                      setFormData({ ...formData, rating: star })
                    }
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      color:
                        star <= (hoverRating || formData.rating)
                          ? "#facc15"
                          : "#d1d5db",
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {formData.rating > 0 && (
              <p className="rating-info">
                You rated this {formData.rating} star
                {formData.rating > 1 ? "s" : ""}.
              </p>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default GuestFeedback;
