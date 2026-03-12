import React, { useState } from 'react';
import { useToast } from '../../../../context/ToastContext';
import './VIPHandling.css';

const VIPHandling = () => {
    const { success, info } = useToast();
    const [vips] = useState([
        {
            id: 1,
            name: 'Robert De Niro',
            level: 'VVIP',
            room: 'Presidential Suite 501',
            arrival: '18:30 Today',
            requirements: 'Allergic to peanuts. Prefers sparkling water at 4°C. Needs absolute privacy.',
            status: 'Arriving Soon'
        },
        {
            id: 2,
            name: 'Sarah Jenkins',
            level: 'Executive',
            room: 'Junior Suite 405',
            arrival: '14:00 Tomorrow',
            requirements: 'Quiet room away from elevator. Late check-out requested.',
            status: 'Confirmed'
        },
        {
            id: 3,
            name: 'Dr. Alan Grant',
            level: 'VIP',
            room: 'Deluxe 302',
            arrival: 'Checked In',
            requirements: 'High-speed internet. Desk with ergonomic chair.',
            status: 'In House'
        }
    ]);

    return (
        <div className="vip-handling-container">
            <div className="bookings-header">
                <h2>VIP Guest Portfolio</h2>
                <div className="header-actions">
                    <button
                        className="add-booking-btn"
                        onClick={() => info('Add VIP Guest form coming soon')}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                        Add VIP Guest
                    </button>
                </div>
            </div>

            <div className="vip-list">
                {vips.map(vip => (
                    <div key={vip.id} className="vip-item">
                        <div className="vip-badge-avatar">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle><path d="M12 11l-2 4h4l-2-4z"></path></svg>
                        </div>
                        <div className="vip-info-main">
                            <div className="vip-status">{vip.status} • {vip.level}</div>
                            <div className="vip-name">{vip.name}</div>
                            <div className="vip-details-grid">
                                <div className="vip-detail-pill">
                                    <span className="pill-label">Room / Assigned</span>
                                    <span className="pill-value">{vip.room}</span>
                                </div>
                                <div className="vip-detail-pill">
                                    <span className="pill-label">Estimated Arrival</span>
                                    <span className="pill-value">{vip.arrival}</span>
                                </div>
                                <div className="vip-detail-pill">
                                    <span className="pill-label">Loyalty Tier</span>
                                    <span className="pill-value">Platinum Member</span>
                                </div>
                                <div className="vip-requirements">
                                    <strong>Preferences:</strong> {vip.requirements}
                                </div>
                            </div>
                        </div>
                        <div className="vip-actions">
                            <button
                                className="track-arrival-btn"
                                onClick={() => success(`Tracking arrival for ${vip.name}`)}
                            >
                                Track Arrival
                            </button>
                            <button
                                className="alert-staff-btn"
                                onClick={() => success(`Service escalated for ${vip.name}`)}
                            >
                                Escalate Service
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <button
                    className="luxury-button"
                    onClick={() => info('Add VIP function coming soon')}
                >
                    Add New VIP Prospect
                </button>
            </div>
        </div>
    );
};

export default VIPHandling;
