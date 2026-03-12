import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import './TopNav.css';

const TopNav = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <nav className="top-nav">
            <div className="nav-brand">
                <div className="hotel-name">RD Serenity Hotel</div>
            </div>

            <div className="nav-center">
                {/* Empty space for center alignment */}
            </div>

            <div className="nav-right">
                <div className="nav-actions">
                    <div className="datetime-display">
                        <div className="date">{formatDate(currentTime)}</div>
                        <div className="time">{formatTime(currentTime)}</div>
                    </div>
                    <div className="welcome-section">
                        <div className="welcome-text">Welcome Admin</div>
                    </div>
                    <button className="logout-btn" onClick={handleLogout}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default TopNav;