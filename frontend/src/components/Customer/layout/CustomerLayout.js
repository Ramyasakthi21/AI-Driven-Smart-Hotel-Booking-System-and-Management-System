import React, { useState } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import TopNavbar from '../../Admin/layout/TopNavbar';
import CustomerSidebar from './CustomerSidebar';
import SectionHeader from '../../Admin/layout/SectionHeader';
import MainContent from '../../Admin/layout/MainContent';
import '../../Admin/Admin.css';
import '../../Admin/layout/AdminLayout.css';
import '../Customer.css';

const MODULE_CONFIG = {
    '/customer/search': {
        title: 'Search Rooms',
        subtitle: 'Find and book your perfect stay'
    },
    '/customer/bookings': {
        title: 'My Bookings',
        subtitle: 'Manage and track your reservations'
    },
    '/customer/payments': {
        title: 'My Payments',
        subtitle: 'View your payment history and download invoices'
    },
    '/customer/feedback': {
        title: 'Feedback',
        subtitle: 'Your experience matters to us'
    },
    '/customer/profile': {
        title: 'My Profile',
        subtitle: 'View and update your personal information'
    }
};

const CustomerLayout = () => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const location = useLocation();

    // Get current module config based on route
    const currentModule = MODULE_CONFIG[location.pathname] || {
        title: 'Customer Portal',
        subtitle: 'Welcome to RD Serenity Hotel'
    };

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    return (
        <div className="admin-layout customer-layout">
            <CustomerSidebar
                isCollapsed={isSidebarCollapsed}
                onToggle={toggleSidebar}
                currentPath={location.pathname}
            />

            <div className="app-shell">
                <TopNavbar
                    isSidebarCollapsed={isSidebarCollapsed}
                    onToggleSidebar={toggleSidebar}
                />

                {/* Conditionally render SectionHeader based on currentModule title/subtitle */}
                {(currentModule.title || currentModule.subtitle) && (
                    <SectionHeader
                        title={currentModule.title}
                        subtitle={currentModule.subtitle}
                        isSidebarCollapsed={isSidebarCollapsed}
                    />
                )}

                <MainContent isSidebarCollapsed={isSidebarCollapsed}>
                    <div className="customer-page-container" style={{ paddingTop: '10px' }}>
                        <Outlet />
                    </div>
                </MainContent>
            </div>
        </div>
    );
};

export default CustomerLayout;
