import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import TopNavbar from './TopNavbar';
import Sidebar from './Sidebar';
import SectionHeader from './SectionHeader';
import MainContent from './MainContent';
import '../Admin.css';
import './AdminLayout.css';

// Module configuration for dynamic section headers
const MODULE_CONFIG = {
    '/admin/dashboard': {
        title: 'Dashboard',
        subtitle: 'Real-time overview of hotel performance and key metrics'
    },
    '/admin/customers': {
        title: 'Customers',
        subtitle: 'Guest profiles, booking history, and customer management'
    },
    '/admin/staff': {
        title: 'Staff',
        subtitle: 'Team management, schedules, and employee information'
    },
    '/admin/rooms': {
        title: 'Rooms',
        subtitle: 'Room inventory, pricing, and availability management'
    },
    '/admin/bookings': {
        title: 'Bookings',
        subtitle: 'Manage, confirm, and track all reservations'
    },
    '/admin/payments': {
        title: 'Payments',
        subtitle: 'Transaction history and revenue tracking'
    },
    '/admin/reports': {
        title: 'Reports',
        subtitle: 'Operational and financial insights'
    },
    '/admin/settings': {
        title: 'Settings',
        subtitle: 'System configuration and preferences'
    },
    '/admin/pricing': {
        title: 'AI Pricing',
        subtitle: 'Automated room rate optimization'
    },
    '/admin/branches': {
        title: 'Branch Management',
        subtitle: 'Manage hotel branches and locations'
    },
    '/admin/staff-performance': {
        title: 'AI Staff Performance Analytics Panel',
        subtitle: 'Real-time machine learning insights on staff connectivity & productivity'
    },
    '/admin/feedback-analysis': {
        title: 'Complaints & Feedback AI',
        subtitle: 'AI-driven sentiment analysis and severity classification'
    }
};

const AdminLayout = ({ children }) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const location = useLocation();

    // Get current module config based on route
    const currentModule = MODULE_CONFIG[location.pathname] || {
        title: 'Dashboard',
        subtitle: 'Real-time overview of hotel performance and key metrics'
    };

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    return (
        <div className="admin-layout">
            {/* Sidebar - Fixed width flex item */}
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                onToggle={toggleSidebar}
                currentPath={location.pathname}
            />

            {/* App Shell - Flex column container for all content */}
            <div className="app-shell">
                {/* Top Navbar - Fixed height flex item */}
                <TopNavbar
                    isSidebarCollapsed={isSidebarCollapsed}
                    onToggleSidebar={toggleSidebar}
                />

                {/* Section Header - Fixed height flex item */}
                <SectionHeader
                    title={currentModule.title}
                    subtitle={currentModule.subtitle}
                    isSidebarCollapsed={isSidebarCollapsed}
                />

                {/* Main Content - Only scrollable area */}
                <MainContent isSidebarCollapsed={isSidebarCollapsed}>
                    {children}
                </MainContent>
            </div>
        </div>
    );
};

export default AdminLayout;