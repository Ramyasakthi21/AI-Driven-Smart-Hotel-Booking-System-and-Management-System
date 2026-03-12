import React from 'react';
import './StatCard.css';

const StatCard = ({ title, value, icon, color, trend, className = '' }) => {
    return (
        <div className={`stat-card ${className}`} style={{ borderLeftColor: color }}>
            <div className="stat-icon" style={{ color }}>
                {icon}
            </div>
            <div className="stat-content">
                <h3 className="stat-title">{title}</h3>
                <p className="stat-value" style={{ color }}>{value}</p>
                {trend && (
                    <div className="stat-trend">
                        <span className={`trend-indicator ${trend.startsWith('+') ? 'positive' : 'negative'}`}>
                            {trend.startsWith('+') ? '↑' : '↓'} {trend}
                        </span>
                        <span className="trend-label">vs last month</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatCard;