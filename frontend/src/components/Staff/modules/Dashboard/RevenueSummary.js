import React, { useState } from 'react';
import './Dashboard.css';

const RevenueSummary = () => {
    const [revenueData] = useState({
        today: 4250.00,
        thisWeek: 28430.00,
        thisMonth: 124500.00,
        bookingsTotal: 12,
        occupancy: 85
    });

    return (
        <div className="revenue-summary">
            <div className="dashboard-grid">
                <div className="dashboard-card status-card">
                    <h4>Revenue (Today)</h4>
                    <div className="status-value">${revenueData.today.toLocaleString()}</div>
                    <p className="status-trend up">↑ 12% from yesterday</p>
                </div>

                <div className="dashboard-card status-card">
                    <h4>Occupancy Rate</h4>
                    <div className="status-value">{revenueData.occupancy}%</div>
                    <p>Rooms currently occupied</p>
                </div>

                <div className="dashboard-card status-card">
                    <h4>Bookings (Today)</h4>
                    <div className="status-value">{revenueData.bookingsTotal}</div>
                    <p>New reservations</p>
                </div>
            </div>

            <div className="dashboard-card full-width" style={{ marginTop: 'var(--spacing-8)' }}>
                <h3>Weekly Performance</h3>
                <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: 'var(--spacing-6)' }}>
                    {[65, 45, 75, 85, 95, 70, 80].map((height, i) => (
                        <div key={i} style={{
                            width: '40px',
                            height: `${height}%`,
                            background: 'var(--gold-primary)',
                            borderRadius: 'var(--radius-sm)',
                            opacity: 0.7 + (i * 0.05)
                        }}></div>
                    ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', padding: 'var(--spacing-2)', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-xs)' }}>
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
            </div>
        </div>
    );
};

export default RevenueSummary;
