import React, { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import "./AdminDashboard.css";

const API_BASE = "http://127.0.0.1:5000/api/feedback";

const sentimentColors = {
  positive: "#10b981",
  neutral: "#fbbf24",
  negative: "#dc2626",
};

const sentimentIcons = {
  positive: "👍",
  neutral: "😐",
  negative: "👎",
};

const AdminDashboard = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({ total: 0, sentiment: [], categories: [] });
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [categoryFilter, setCategoryFilter] = useState("");

  // Fetch all feedbacks
  const fetchFeedbacks = async () => {
    try {
      let url = `${API_BASE}/all`;
      if (categoryFilter) url += `?category=${categoryFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setFeedbacks(data);
    } catch (err) {
      console.error("Error fetching feedbacks:", err);
    }
  };

  // Fetch stats for charts and summary
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const deleteFeedback = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchFeedbacks();
        fetchStats();
        setDeleteSuccess(true);
        setTimeout(() => setDeleteSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error deleting feedback:", err);
    }
  };

  const handleDeleteClick = (id) => setConfirmDelete({ open: true, id });
  const handleConfirmDelete = () => {
    deleteFeedback(confirmDelete.id);
    setConfirmDelete({ open: false, id: null });
  };
  const handleCancelDelete = () => setConfirmDelete({ open: false, id: null });

  useEffect(() => { fetchFeedbacks(); }, [categoryFilter]);
  useEffect(() => { fetchStats(); }, []);

  // Helper for stats
  const getSentiment = (key) => stats.sentiment.find((s) => s.sentiment === key)?.count || 0;
  const avgRating = stats.categories?.length
    ? (stats.categories.reduce((a, c) => a + (c.avg_rating || 0), 0) / stats.categories.length).toFixed(2)
    : "--";

  return (
    <div className="admin-dashboard">
      {/* Floating Success Notification */}
      {deleteSuccess && <div className="fixed-notification">Feedback successfully deleted!</div>}

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h2>Admin Dashboard</h2>
          <span style={{ fontSize: "0.98rem", color: "#757575" }}>
            Interactive overview of all user feedback
          </span>
        </div>
        <button onClick={() => { localStorage.removeItem("admin"); window.location = "/"; }} className="logout-btn">
          Logout
        </button>
      </div>

      {/* Statistic Cards */}
      <div className="summary-cards">
        <div className="card card-total">
          <span className="card-icon">💬</span>
          Total Feedback: {stats.total || 0}
        </div>
        <div className="card card-positive">
          <span className="card-icon">{sentimentIcons.positive}</span>
          Positive: {getSentiment("positive")}
        </div>
        <div className="card card-neutral">
          <span className="card-icon">{sentimentIcons.neutral}</span>
          Neutral: {getSentiment("neutral")}
        </div>
        <div className="card card-negative">
          <span className="card-icon">{sentimentIcons.negative}</span>
          Negative: {getSentiment("negative")}
        </div>
        <div className="card card-rating">
          <span className="card-icon">⭐</span>
          Avg Rating: {avgRating}
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="chart-box">
          <div className="chart-title">Sentiment Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={stats.sentiment.map(s => ({ name: s.sentiment, value: s.count }))}
                dataKey="value"
                nameKey="name"
                outerRadius={70}
                label={({ name, percent }) =>
                  `${name[0].toUpperCase() + name.slice(1)} (${(percent * 100).toFixed(0)}%)`
                }
              >
                {stats.sentiment.map((s) => (
                  <Cell key={s.sentiment} fill={sentimentColors[s.sentiment]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-box">
          <div className="chart-title">Category Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.categories}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-box">
          <div className="chart-title">Sentiment Trends Over Time</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={stats.trends || [
                { month: "Jan", positive: 0, negative: 0 },
                { month: "Feb", positive: 0, negative: 0 },
                { month: "Mar", positive: 0, negative: 0 },
                { month: "Apr", positive: 0, negative: 0 },
                { month: "May", positive: 0, negative: 0 },
                { month: "Jun", positive: 0, negative: 0 },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="positive"
                stroke={sentimentColors.positive}
                activeDot={{ r: 6 }}
                name="Positive"
              />
              <Line
                type="monotone"
                dataKey="negative"
                stroke={sentimentColors.negative}
                activeDot={{ r: 6 }}
                name="Negative"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feedback Table */}
      <h4 style={{ fontWeight: 600, margin: "20px 0 7px 2px", color: "#232323" }}>All Feedback Submissions</h4>
      <div className="table-controls-row">
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {stats.categories.map(cat => (
            <option key={cat.category} value={cat.category}>{cat.category[0].toUpperCase() + cat.category.slice(1)}</option>
          ))}
        </select>
      </div>

      <div style={{overflowX: 'auto'}}>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User/Guest</th>
              <th>Email</th>
              <th>Type</th>
              <th>Message</th>
              <th>Rating</th>
              <th>Sentiment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.length > 0 ? (
              feedbacks.map((f) => (
                <tr key={f.id}>
                  <td>{f.id}</td>
                  <td>{f.name}</td>
                  <td style={{fontSize: "0.94em"}}>{f.email || "—"}</td>
                  <td>{f.category}</td>
                  <td style={{maxWidth: 170, minWidth: 80, whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden"}} title={f.message}>{f.message}</td>
                  <td>
                    <span style={{ color: "#fbbf24" }}>{'★'.repeat(Number(f.rating) || 0)}</span>
                    <span style={{ color: "#c4c4c4" }}>{'★'.repeat(5 - (Number(f.rating) || 0))}</span>
                  </td>
                  <td>
                    <span style={{
                      background: sentimentColors[f.sentiment] + "16",
                      color: sentimentColors[f.sentiment],
                      borderRadius: 6,
                      display: "inline-block",
                      padding: "2px 9px",
                      fontSize: "1em",
                      fontWeight: 600,
                    }}>
                      {f.sentiment[0].toUpperCase() + f.sentiment.slice(1)}
                    </span>
                  </td>
                  <td>
                    <button className="delete-btn" onClick={() => handleDeleteClick(f.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", color: "#aaa" }}>No feedbacks found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      {confirmDelete.open && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Are you sure?</h3>
            <p>Do you really want to delete this feedback?</p>
            <div className="modal-actions">
              <button className="btn-confirm" onClick={handleConfirmDelete}>Yes</button>
              <button className="btn-cancel" onClick={handleCancelDelete}>No</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
