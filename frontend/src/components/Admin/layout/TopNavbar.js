import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './TopNavbar.css';

const TopNavbar = ({ isSidebarCollapsed, onToggleSidebar }) => {
    const { user, logout: authLogout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        authLogout();
        navigate('/');
    };

    const getCurrentTime = () => {
        return new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const getCurrentDate = () => {
        return new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <nav className={`top-navbar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
            <div className="navbar-left">
                <button
                    className="sidebar-toggle"
                    onClick={onToggleSidebar}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M3 12h18M3 6h18M3 18h18"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                </button>

                <div className="time-display">
                    <div className="current-time">{getCurrentTime()}</div>
                    <div className="current-date">{getCurrentDate()}</div>
                </div>
            </div>

            <div className="navbar-center">
                <div className="welcome-message">
                    Welcome, {user?.full_name || 'User'}
                </div>
            </div>

            <div className="navbar-right">
                <button className="logout-button" onClick={handleLogout}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
};

export default TopNavbar;