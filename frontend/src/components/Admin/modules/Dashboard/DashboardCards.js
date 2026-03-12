import React from 'react';
import './DashboardCards.css';

const DashboardCards = ({ stats, recentBookings }) => {
    const statCards = [
        {
            title: "Total Bookings",
            value: stats.bookings?.total || 0,
            change: "From " + (stats.bookings?.pending || 0) + " pending",
            icon: "🏨",
            color: "blue"
        },
        {
            title: "Revenue",
            value: "$" + (stats.revenue?.total || 0).toLocaleString(),
            change: "Total Revenue",
            icon: "💵",
            color: "green"
        },
        {
            title: "Occupancy Rate",
            value: (stats.rooms?.occupied / stats.rooms?.total * 100 || 0).toFixed(1) + "%",
            change: stats.rooms?.occupied + "/" + stats.rooms?.total + " rooms",
            icon: "📊",
            color: "amber"
        },
        {
            title: "Active Customers",
            value: stats.customers?.active || 0,
            change: "Out of " + (stats.customers?.total || 0),
            icon: "⭐",
            color: "purple"
        }
    ];

    return (
        <div className="dashboard-content">
            {/* Stats Cards Grid */}
            <div className="stats-grid">
                {statCards.map((stat, index) => (
                    <div key={index} className="luxury-card stat-card">
                        <div className="stat-card-content">
                            <div className="stat-icon">{stat.icon}</div>
                            <div className="stat-info">
                                <h3 className="stat-title">{stat.title}</h3>
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-change positive">{stat.change}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity Section Removed */}


            {/* Quick Actions */}
            <div className="quick-actions-section">
                <div className="luxury-card section-header-card">
                    <h2>Quick Actions</h2>
                </div>

                <div className="action-grid">
                    <button className="luxury-card action-card">
                        <span className="action-icon">➕</span>
                        <span className="action-text">New Booking</span>
                    </button>
                    <button className="luxury-card action-card">
                        <span className="action-icon">👥</span>
                        <span className="action-text">Add Guest</span>
                    </button>
                    <button className="luxury-card action-card">
                        <span className="action-icon">🏨</span>
                        <span className="action-text">Manage Rooms</span>
                    </button>
                    <button className="luxury-card action-card">
                        <span className="action-icon">📊</span>
                        <span className="action-text">View Reports</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardCards;