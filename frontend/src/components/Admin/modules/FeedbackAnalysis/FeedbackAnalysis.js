import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import AIComplaintInsights from './AIComplaintInsights';
import './FeedbackAnalysis.css';

const FeedbackAnalysis = () => {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ severity: '', category: '', status: 'pending' });
    const { success, error } = useToast();

    useEffect(() => {
        fetchFeedback();
    }, [filter]);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getDetailedFeedback(filter);
            setFeedback(response.data.feedback);
        } catch (err) {
            console.error('Error fetching feedback:', err);
            error('Failed to load feedback');
        } finally {
            setLoading(false);
        }
    };

    const handleResolve = async (id) => {
        try {
            await adminAPI.resolveFeedback(id);
            success('Complaint marked as resolved');
            fetchFeedback(); // Refresh list
        } catch (err) {
            console.error('Error resolving feedback:', err);
            error('Failed to resolve complaint');
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'High': return '#ef4444';
            case 'Medium': return '#f59e0b';
            case 'Low': return '#10b981';
            default: return '#64748b';
        }
    };

    return (
        <div className="feedback-analysis-page">
            <div className="page-layout">
                <main className="main-content">

                    <div className="filters-bar luxury-card">
                        <div className="filter-group">
                            <label>Severity:</label>
                            <select value={filter.severity} onChange={(e) => setFilter({ ...filter, severity: e.target.value })}>
                                <option value="">All Severities</option>
                                <option value="High">🔴 High Priority</option>
                                <option value="Medium">🟠 Medium Priority</option>
                                <option value="Low">🟢 Low Priority</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Category:</label>
                            <select value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}>
                                <option value="">All Categories</option>
                                <option value="Service">Service</option>
                                <option value="Room">Room</option>
                                <option value="Cleanliness">Cleanliness</option>
                                <option value="Safety">Safety</option>
                                <option value="General">General</option>
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Status:</label>
                            <select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
                                <option value="pending">⏳ Pending</option>
                                <option value="resolved">✅ Resolved</option>
                                <option value="">All</option>
                            </select>
                        </div>
                    </div>

                    <div className="feedback-list">
                        {loading ? (
                            <div className="loading-state">Analyzing data...</div>
                        ) : feedback.length === 0 ? (
                            <div className="empty-state luxury-card">No feedback matching your criteria.</div>
                        ) : (
                            feedback.map((item) => (
                                <div key={item.id} className="feedback-card luxury-card animate-in" style={{ borderLeft: `6px solid ${getSeverityColor(item.severity)}` }}>
                                    <div className="card-header">
                                        <div className="user-info">
                                            <div className="avatar">{item.customer_name?.[0]}</div>
                                            <div>
                                                <h4>{item.customer_name}</h4>
                                                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="severity-badge" style={{ backgroundColor: `${getSeverityColor(item.severity)}20`, color: getSeverityColor(item.severity) }}>
                                            {item.severity} Priority
                                        </div>
                                    </div>
                                    <div className="card-body">
                                        <div className="rating-row">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={i < item.rating ? 'star filled' : 'star'}>★</span>
                                            ))}
                                            <span className="category-tag">{item.category}</span>
                                        </div>
                                        <p className="comment">"{item.comment}"</p>
                                    </div>
                                    <div className="card-footer">
                                        <div className="ai-insight">
                                            <span className="ai-icon">🧠</span>
                                            <span className="insight-text">
                                                AI Sentiment Score: <strong>{(item.sentiment_score * 100).toFixed(0)}%</strong>
                                                {item.severity === 'High' && " • Immediate action recommended"}
                                            </span>
                                        </div>
                                        {item.status !== 'resolved' ? (
                                            <button
                                                className="action-button resolve-btn"
                                                onClick={() => handleResolve(item.id)}
                                            >
                                                Resolve Now
                                            </button>
                                        ) : (
                                            <span className="resolved-badge">Successfully Resolved</span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </main>

                <aside className="sidebar-insights">
                    <AIComplaintInsights />
                </aside>
            </div >
        </div >
    );
};

export default FeedbackAnalysis;
