import React, { useState, useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import TopNavbar from '../../Admin/layout/TopNavbar';
import StaffSidebar from './StaffSidebar';
import SectionHeader from '../../Admin/layout/SectionHeader';
import MainContent from '../../Admin/layout/MainContent';
import { useAuth } from '../../../context/AuthContext';
import { staffAPI } from '../../../services/api';
import '../../Admin/Admin.css';
import '../../Admin/layout/AdminLayout.css';
import './StaffLayout.css';

const StaffLayout = () => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [roleConfig, setRoleConfig] = useState(null);
    const location = useLocation();
    const { user } = useAuth();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await staffAPI.getDashboard();
                setRoleConfig(response.data.role_config);
            } catch (error) {
                console.error('Failed to fetch staff dashboard data', error);
            }
        };

        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    // Dynamic title based on path
    const getModuleTitle = () => {
        const path = location.pathname;
        if (path === '/staff/dashboard') return { title: `${user?.role} Dashboard`, subtitle: `Welcome back, ${user?.full_name}` };
        if (path === '/staff/attendance') return { title: 'Attendance', subtitle: 'Manage your daily check-in and out' };
        if (path === '/staff/profile') return { title: 'My Profile', subtitle: 'Manage your personal information' };
        if (path === '/staff/notifications') return { title: 'Notifications', subtitle: 'Stay updated with latest alerts' };
        if (path === '/staff/schedule') return { title: 'Shift Schedule', subtitle: 'View your upcoming work hours' };
        if (path === '/staff/tasks') return { title: 'Tasks & Assignments', subtitle: 'Track your daily responsibilities' };

        // Handle dynamic modules from roleConfig
        const moduleName = path.split('/').pop().replace(/-/g, ' ');
        const capitalizedModule = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

        return {
            title: capitalizedModule,
            subtitle: `Manage ${moduleName} operations`
        };
    };

    const { title, subtitle } = getModuleTitle();

    if (!roleConfig) {
        return (
            <div style={{
                display: 'flex',
                height: '100vh',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--page-background)',
                color: 'var(--gold-primary)',
                fontFamily: 'var(--font-family-primary)'
            }}>
                <div className="loading-spinner">Loading staff portal...</div>
            </div>
        );
    }

    return (
        <div className="admin-layout staff-layout">
            <StaffSidebar
                isCollapsed={isSidebarCollapsed}
                onToggle={toggleSidebar}
                currentPath={location.pathname}
                roleConfig={roleConfig}
            />

            <div className="app-shell">
                <TopNavbar
                    isSidebarCollapsed={isSidebarCollapsed}
                    onToggleSidebar={toggleSidebar}
                />

                <SectionHeader
                    title={title}
                    subtitle={subtitle}
                    isSidebarCollapsed={isSidebarCollapsed}
                />

                <MainContent isSidebarCollapsed={isSidebarCollapsed}>
                    <Outlet />
                </MainContent>
            </div>
        </div>
    );
};

export default StaffLayout;
