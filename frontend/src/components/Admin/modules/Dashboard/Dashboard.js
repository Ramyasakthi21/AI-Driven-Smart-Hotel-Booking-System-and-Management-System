import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import DashboardCards from './DashboardCards';
import BranchComparison from './BranchComparison';
import AIComplaintInsights from '../FeedbackAnalysis/AIComplaintInsights';
import './Dashboard.css';

const Dashboard = () => {
    const { isSuperAdmin } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recentBookings, setRecentBookings] = useState([]);
    const [branchData, setBranchData] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await adminAPI.getDashboardStats();
            const { stats, recent_bookings, branch_comparison } = response.data;
            setStats(stats);
            setRecentBookings(recent_bookings || []);
            if (branch_comparison) {
                setBranchData(branch_comparison);
            }
            setLoading(false);
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
            setLoading(false);
        }
    };


    useEffect(() => {
        if (!loading && stats) {
            console.log("Dashboard Debug:");
            console.log("isSuperAdmin:", isSuperAdmin);
            console.log("branchData:", branchData);
        }
    }, [loading, stats, isSuperAdmin, branchData]);

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div className="dashboard">
            <div className="dashboard-content">
                <h1 style={{ color: '#3a2a1a', marginBottom: '20px' }}>Dashboard Overview</h1>

                {stats && <DashboardCards stats={stats} recentBookings={recentBookings} />}

                <div className="dashboard-grid-secondary" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px', marginTop: '24px' }}>
                    <div className="left-column">
                        {isSuperAdmin && (
                            <BranchComparison data={branchData} />
                        )}
                        {!isSuperAdmin && (
                            <div className="placeholder-card luxury-card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                <p>Standard analytics for your branch will appear here.</p>
                            </div>
                        )}
                    </div>
                    <div className="right-column">
                        <AIComplaintInsights />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;