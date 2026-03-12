import React from 'react';
import { useAuth } from '../../../../context/AuthContext';
import './StaffProfile.css';

const StaffProfile = () => {
    const { user } = useAuth();

    return (
        <div className="staff-profile-container">
            <div className="profile-card">
                <div className="profile-header" style={{ background: 'var(--gold-primary)' }}>
                    <div className="profile-avatar-large">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <div className="profile-title">
                        <h2>{user?.full_name}</h2>
                        <span className="badge">{user?.role}</span>
                    </div>
                </div>

                <div className="profile-content">
                    <div className="info-section">
                        <h3>Personal Information</h3>
                        <div className="info-grid">
                            <div className="info-item">
                                <label>Full Name</label>
                                <p>{user?.full_name}</p>
                            </div>
                            <div className="info-item">
                                <label>Email Address</label>
                                <p>{user?.email}</p>
                            </div>
                            <div className="info-item">
                                <label>Phone Number</label>
                                <p>{user?.phone || 'Not provided'}</p>
                            </div>
                            <div className="info-item">
                                <label>Employee ID</label>
                                <p>EMP-{user?.id?.toString().padStart(4, '0')}</p>
                            </div>
                        </div>
                    </div>

                    <div className="info-section">
                        <h3>Employment Details</h3>
                        <div className="info-grid">
                            <div className="info-item">
                                <label>Department</label>
                                <p>{user?.role?.includes('Manager') ? 'Administration' : 'Operations'}</p>
                            </div>
                            <div className="info-item">
                                <label>Joining Date</label>
                                <p>{new Date(user?.created_at).toLocaleDateString()}</p>
                            </div>
                            <div className="info-item">
                                <label>Status</label>
                                <p className="status-active">Active</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StaffProfile;
