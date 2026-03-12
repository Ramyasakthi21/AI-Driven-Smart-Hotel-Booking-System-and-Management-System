import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../Customer.css';

const EmptyState = () => {
    const navigate = useNavigate();

    return (
        <div className="luxury-card empty-state" style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'transparent',
            boxShadow: 'none',
            border: '2px dashed var(--color-border)'
        }}>
            <div className="empty-icon" style={{ fontSize: '48px', marginBottom: '20px' }}>
                🏨
            </div>
            <h3 style={{ marginBottom: '10px', fontSize: '20px' }}>No Bookings Yet</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '30px', maxWidth: '400px', margin: '0 auto 30px' }}>
                You haven't made any reservations yet. Discover our luxury rooms and book your perfect stay today!
            </p>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                    className="luxury-button"
                    onClick={() => navigate('/customer/search')}
                    style={{
                        padding: '12px 40px',
                        width: 'auto',
                        minWidth: '200px'
                    }}
                >
                    Browse Rooms
                </button>
            </div>
        </div>
    );
};

export default EmptyState;
