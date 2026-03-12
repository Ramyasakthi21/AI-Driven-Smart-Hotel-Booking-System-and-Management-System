import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import './AIComplaintInsights.css';

const AIComplaintInsights = () => {
    const [insights, setInsights] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInsights();
        // Set up interval for "real-time" alerts
        const interval = setInterval(fetchInsights, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const fetchInsights = async () => {
        try {
            const response = await adminAPI.getFeedbackInsights();
            setInsights(response.data);
        } catch (err) {
            console.error('Error fetching AI insights:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !insights) return <div className="ai-insights-loading">Analysing customer sentiment...</div>;

    return (
        <div className="ai-complaint-insights">
            <div className="insights-header">
                <h3>🧠 AI Complaint Insights Panel</h3>
                <span className="ai-badge">System Live</span>
            </div>

            <div className="insights-stats-grid">
                <div className="insight-stat-card">
                    <span className="stat-label">Total Complaints</span>
                    <span className="stat-value">{insights.summary.total}</span>
                </div>
                <div className="insight-stat-card high-priority">
                    <span className="stat-label">High Priority Alerts</span>
                    <span className="stat-value">{insights.summary.high_priority_count}</span>
                </div>
                <div className="insight-stat-card">
                    <span className="stat-label">Avg Sentiment</span>
                    <span className="stat-value" style={{
                        color: insights.summary.avg_sentiment < 0 ? '#ef4444' : '#10b981'
                    }}>
                        {(insights.summary.avg_sentiment * 100).toFixed(0)}%
                    </span>
                </div>
            </div>

            <div className="severity-chart-panel">
                <h4>Severity Distribution</h4>
                <div className="modern-progress-stack">
                    {insights.severity_distribution.map((item, index) => {
                        const width = (item.count / (insights.summary.total || 1)) * 100;
                        return (
                            <div
                                key={index}
                                className="progress-segment"
                                style={{ width: `${width}%`, backgroundColor: item.color }}
                                title={`${item.name}: ${item.count}`}
                            ></div>
                        );
                    })}
                </div>
                <div className="chart-legend">
                    {insights.severity_distribution.map((item, index) => (
                        <div key={index} className="legend-item">
                            <span className="legend-color" style={{ backgroundColor: item.color }}></span>
                            <span className="legend-text">{item.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="priority-alerts-panel">
                <h4>🚨 Recent High Priority Alerts</h4>
                <div className="alerts-list">
                    {insights.alerts.length === 0 ? (
                        <p className="no-alerts">No urgent issues detected. System stable. ✅</p>
                    ) : (
                        insights.alerts.map((alert) => (
                            <div key={alert.id} className="priority-alert-item animate-in">
                                <div className="alert-meta">
                                    <span className="alert-branch">{alert.branch}</span>
                                    <span className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <div className="alert-body">
                                    <strong>{alert.customer_name}:</strong> {alert.issue}
                                </div>
                                <div className="alert-tags">
                                    <span className="tag-urgent">URGENT</span>
                                    <span className="tag-category">{alert.category}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIComplaintInsights;
