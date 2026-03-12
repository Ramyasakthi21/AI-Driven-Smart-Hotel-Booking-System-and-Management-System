import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import '../../Admin/layout/Sidebar.css'; // Reuse Admin Sidebar styles

const NAV_ICONS = {
    search: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
    ),
    bookings: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
    ),
    profile: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
        </svg>
    ),
    payments: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
        </svg>
    )
};

const CustomerSidebar = ({ isCollapsed, onToggle, currentPath }) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        { id: 'search', label: 'Search Rooms', icon: NAV_ICONS.search, path: '/customer/search' },
        { id: 'bookings', label: 'My Bookings', icon: NAV_ICONS.bookings, path: '/customer/bookings' },
        { id: 'payments', label: 'My Payments', icon: NAV_ICONS.payments, path: '/customer/payments' },
        {
            id: 'feedback', label: 'Feedback', icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                </svg>
            ), path: '/customer/feedback'
        },
        { id: 'profile', label: 'My Profile', icon: NAV_ICONS.profile, path: '/customer/profile' }
    ];

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <aside className={`sidebar ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
            {/* Profile Section */}
            <div className="sidebar-profile">
                <div className="profile-avatar">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'white' }}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </div>
                {!isCollapsed && (
                    <div className="profile-info" style={{ marginTop: '12px' }}>
                        <div className="profile-name">{user?.full_name || 'Guest'}</div>
                        <div className="profile-role" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', textAlign: 'center' }}>Customer</div>
                    </div>
                )}
            </div>

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                <ul className="nav-menu">
                    {menuItems.map(item => (
                        <li key={item.id} className="nav-item">
                            <button
                                className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
                                onClick={() => handleNavigation(item.path)}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                {!isCollapsed && (
                                    <span className="nav-text">{item.label}</span>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Footer */}
            {!isCollapsed && (
                <div className="sidebar-footer">
                    <div className="system-info">
                        <div className="version">v2.0.0</div>
                        <div className="status online">Online</div>
                    </div>
                </div>
            )}
        </aside>
    );
};

export default CustomerSidebar;
