import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import '../../Admin/layout/Sidebar.css';

const NAV_ICONS = {
    dashboard: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
        </svg>
    ),
    attendance: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
            <polyline points="12 11 12 13 14 13"></polyline>
        </svg>
    ),
    tasks: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 11 12 14 22 4"></polyline>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
    ),
    profile: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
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
    reports: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
        </svg>
    ),
    performance: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
        </svg>
    ),
    notifications: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
    ),
    attendance_overview: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
    ),
    revenue: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
    ),
    schedule: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
            <circle cx="12" cy="16" r="3"></circle>
            <polyline points="12 14 12 16 14 16"></polyline>
        </svg>
    ),
    swap: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 3 21 3 21 8"></polyline>
            <line x1="4" y1="20" x2="21" y2="3"></line>
            <polyline points="21 16 21 21 16 21"></polyline>
            <line x1="15" y1="15" x2="21" y2="21"></line>
            <line x1="4" y1="4" x2="9" y2="9"></line>
        </svg>
    ),
    generic: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
    ),
    cleaning: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
            <path d="m11 13 2 2"></path>
            <path d="m13 13-2 2"></path>
        </svg>
    ),
    guest_requests: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
        </svg>
    ),
    vip: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1"></circle>
        </svg>
    ),
    kitchen: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 13h12l1 7H5l1-7Z"></path>
            <path d="M8 13V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v7"></path>
            <path d="M12 4V2"></path>
        </svg>
    ),
    inventory: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"></path>
            <path d="M21 12v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6"></path>
            <path d="M3 8h18"></path>
            <path d="M10 12h4"></path>
        </svg>
    ),
    tickets: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"></path>
            <line x1="13" y1="5" x2="13" y2="19"></line>
        </svg>
    ),
    assets: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
        </svg>
    ),
    payment: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
        </svg>
    ),
    walkin: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="8.5" cy="7" r="4"></circle>
            <polyline points="17 11 19 13 23 9"></polyline>
        </svg>
    ),
    room: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
    ),
    queue: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
    ),
    delivery: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13"></rect>
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
            <circle cx="5.5" cy="18.5" r="2.5"></circle>
            <circle cx="18.5" cy="18.5" r="2.5"></circle>
        </svg>
    )
};

const StaffSidebar = ({ isCollapsed, onToggle, currentPath, roleConfig }) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Map module names to icons and paths
    const getModuleConfig = (moduleName) => {
        const lowerName = moduleName.toLowerCase();

        // Exact matches first
        if (lowerName === 'dashboard') return { icon: NAV_ICONS.dashboard, path: '/staff/dashboard' };
        if (lowerName === 'attendance') return { icon: NAV_ICONS.attendance, path: '/staff/attendance' };
        if (lowerName === 'profile') return { icon: NAV_ICONS.profile, path: '/staff/profile' };

        // Pattern matches - IMPORTANT: Check specific patterns before generic ones
        if (lowerName.includes('notification')) return { icon: NAV_ICONS.notifications, path: '/staff/notifications' };

        // Check for luggage BEFORE checking for generic "task" to avoid conflicts
        if (lowerName.includes('luggage')) return { icon: NAV_ICONS.generic, path: '/staff/luggage-tasks' };

        // Now check for generic task (will match "Tasks" but not "Luggage Tasks" since we checked luggage first)
        if (lowerName.includes('task')) return { icon: NAV_ICONS.tasks, path: '/staff/tasks' };

        if (lowerName.includes('booking') || lowerName.includes('check-in')) return { icon: NAV_ICONS.bookings, path: `/staff/${lowerName.replace(/ /g, '-')}` };
        if (lowerName.includes('report')) return { icon: NAV_ICONS.reports, path: '/staff/reports' };
        if (lowerName.includes('shift requests')) return { icon: NAV_ICONS.swap, path: '/staff/shift-requests' };
        if (lowerName.includes('cleaning status')) return { icon: NAV_ICONS.cleaning, path: '/staff/cleaning-status' };
        if (lowerName === 'cleaning schedule') return { icon: NAV_ICONS.schedule, path: '/staff/cleaning-schedule' };
        if (lowerName.includes('shift') || lowerName.includes('schedule')) return { icon: NAV_ICONS.schedule, path: '/staff/shift-schedule' };
        if (lowerName.includes('revenue')) return { icon: NAV_ICONS.revenue, path: '/staff/revenue-summary' };
        if (lowerName.includes('attendance overview')) return { icon: NAV_ICONS.attendance_overview, path: '/staff/attendance-overview' };
        if (lowerName.includes('guest request')) return { icon: NAV_ICONS.guest_requests, path: '/staff/guest-requests' };
        if (lowerName.includes('vip handling')) return { icon: NAV_ICONS.vip, path: '/staff/vip-handling' };
        if (lowerName.includes('kitchen') || lowerName.includes('order')) return { icon: NAV_ICONS.kitchen, path: '/staff/kitchen-orders' };
        if (lowerName.includes('inventory')) return { icon: NAV_ICONS.inventory, path: '/staff/inventory' };
        if (lowerName.includes('menu')) return { icon: NAV_ICONS.reports, path: '/staff/menu-management' };
        if (lowerName === 'tickets') return { icon: NAV_ICONS.tickets, path: '/staff/tickets', developed: true };
        if (lowerName.includes('asset')) return { icon: NAV_ICONS.assets, path: '/staff/asset-issues', developed: true };
        if (lowerName.includes('payment')) return { icon: NAV_ICONS.payment, path: '/staff/payment-status', developed: true };
        if (lowerName.includes('walk-in')) return { icon: NAV_ICONS.walkin, path: '/staff/walk-ins', developed: true };
        if (lowerName.includes('guest queue')) return { icon: NAV_ICONS.queue, path: '/staff/guest-queue', developed: true };
        if (lowerName.includes('room assignment')) return { icon: NAV_ICONS.room, path: '/staff/room-assignment', developed: true };
        if (lowerName.includes('guest deliveries')) return { icon: NAV_ICONS.delivery, path: '/staff/guest-deliveries' };
        if (lowerName === 'tasks') return { icon: NAV_ICONS.generic, path: '/staff/tasks' };

        if (lowerName.includes('performance') || lowerName.includes('kpi')) return { icon: NAV_ICONS.performance, path: '/staff/property-performance' };

        return {
            icon: NAV_ICONS.generic,
            path: `/staff/${lowerName.replace(/ /g, '-')}`,
            developed: false
        };
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <aside className={`sidebar ${isCollapsed ? 'sidebar-collapsed' : ''}`} style={{ borderColor: roleConfig.theme_accent }}>
            <div className="sidebar-profile">
                <div className="profile-avatar" style={{ background: roleConfig.theme_accent }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'white' }}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </div>
                {!isCollapsed && (
                    <div className="profile-info" style={{ marginTop: '12px' }}>
                        <div className="profile-name">{user?.full_name}</div>
                        <div className="profile-role" style={{ color: 'var(--gold-primary)', fontSize: 'var(--font-size-xs)' }}>
                            {user?.role}
                        </div>
                    </div>
                )}
            </div>

            <nav className="sidebar-nav">
                <ul className="nav-menu">
                    {roleConfig.modules.sort().map((moduleName, index) => {
                        const { icon, path } = getModuleConfig(moduleName);
                        const isActive = currentPath === path;

                        return (
                            <li key={index} className="nav-item">
                                <button
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                    onClick={() => handleNavigation(path)}
                                    style={isActive ? {
                                        color: roleConfig.theme_accent,
                                        borderLeft: `4px solid ${roleConfig.theme_accent}`,
                                        background: `linear-gradient(90deg, ${roleConfig.theme_accent}15 0%, transparent 100%)`
                                    } : {}}
                                >
                                    <span className="nav-icon" style={isActive ? { color: roleConfig.theme_accent } : {}}>{icon}</span>
                                    {!isCollapsed && (
                                        <span className="nav-text">{moduleName}</span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {!isCollapsed && (
                <div className="sidebar-footer">
                    <div className="system-info">
                        <div className="version">Staff Portal v1.0</div>
                        <div className="status online">Online</div>
                    </div>
                </div>
            )}
        </aside>
    );
};

export default StaffSidebar;
