import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import './Dashboard.css';

const Dashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await staffAPI.getDashboard();
                setData(response.data);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) return <div>Loading dashboard...</div>;
    if (!data) return <div>Error loading dashboard.</div>;

    const { user, role_config, stats } = data;

    return (
        <div className="staff-dashboard">
            <div className="dashboard-grid">
                {/* Role-Specific Widgets */}
                {role_config.widgets.map((widget, index) => (
                    <div key={index} className="dashboard-card widget-card">
                        <div className="widget-icon" style={{ background: role_config.theme_accent }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                <line x1="9" y1="21" x2="9" y2="9"></line>
                            </svg>
                        </div>
                        <div className="widget-content">
                            <h4>{widget}</h4>
                            <div className="widget-value">--</div>
                            <p className="widget-trend">Refresh to see live data</p>
                        </div>
                    </div>
                ))}

                {/* Shared Stats */}
                <div className="dashboard-card status-card">
                    <h4>Notifications</h4>
                    <div className="status-value">{stats.notifications_count}</div>
                    <p>Unread updates</p>
                </div>

                <div className="dashboard-card status-card">
                    <h4>Pending Tasks</h4>
                    <div className="status-value">{stats.tasks_pending}</div>
                    <p>Assigned to you</p>
                </div>
            </div>

            <div className="recent-activity dashboard-card">
                <h3>Recent Activity</h3>
                <div className="activity-list">
                    <div className="activity-item">
                        <div className="activity-dot"></div>
                        <div className="activity-info">
                            <p className="activity-text">Logged into the system</p>
                            <p className="activity-time">{new Date(data.server_time).toLocaleTimeString()}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
