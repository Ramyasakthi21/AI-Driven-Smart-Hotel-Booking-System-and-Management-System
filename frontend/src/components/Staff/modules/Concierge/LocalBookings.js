import React, { useState } from 'react';
import { useToast } from '../../../../context/ToastContext';
import './LocalBookings.css';

const LocalBookings = () => {
    const { success, info } = useToast();
    const [bookings, setBookings] = useState([
        {
            id: 1,
            guest: 'John Smith',
            room: '101',
            type: 'Spa session',
            time: '2026-02-03 14:00',
            status: 'confirmed',
            people: 2
        },
        {
            id: 2,
            guest: 'Emily Davis',
            room: '205',
            type: 'City Tour',
            time: '2026-02-04 09:00',
            status: 'pending',
            people: 4
        },
        {
            id: 3,
            guest: 'Michael Brown',
            room: '302',
            type: 'Restaurant Table',
            time: '2026-02-03 20:00',
            status: 'confirmed',
            people: 2
        }
    ]);

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        guest: '',
        room: '',
        type: 'Spa session',
        time: '',
        people: 1
    });

    const handleAddBooking = (e) => {
        e.preventDefault();
        const newBooking = {
            id: Date.now(),
            ...formData,
            status: 'pending'
        };
        setBookings(prev => [newBooking, ...prev]);
        setShowForm(false);
        setFormData({ guest: '', room: '', type: 'Spa session', time: '', people: 1 });
        success(`New ${formData.type} booked for ${formData.guest}`);
    };

    const handleStatusUpdate = (id, newStatus) => {
        const booking = bookings.find(b => b.id === id);
        if (!booking) return;

        setBookings(prev => prev.map(b =>
            b.id === id ? { ...b, status: newStatus } : b
        ));

        if (newStatus === 'confirmed') {
            success(`Confirmed ${booking.type} for ${booking.guest}`);
        } else if (newStatus === 'cancelled') {
            success(`Cancelled ${booking.type} for ${booking.guest}`);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return 'var(--status-success)';
            case 'pending': return 'var(--gold-primary)';
            case 'cancelled': return 'var(--status-error)';
            default: return 'var(--text-secondary)';
        }
    };

    const getTypeColor = (type) => {
        if (type.includes('Spa')) return '#e83e8c';
        if (type.includes('Tour')) return '#007bff';
        if (type.includes('Restaurant')) return '#fd7e14';
        return 'var(--gold-primary)';
    };

    return (
        <div className="local-bookings-container">
            <div className="bookings-stats">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--gold-primary)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </div>
                    <div className="stat-info">
                        <h4>Today's Appointments</h4>
                        <div className="stat-value">12</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--status-success)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                    <div className="stat-info">
                        <h4>Confirmed</h4>
                        <div className="stat-value">8</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--gold-accent)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    </div>
                    <div className="stat-info">
                        <h4>Pending</h4>
                        <div className="stat-value">4</div>
                    </div>
                </div>
            </div>

            <div className="bookings-header">
                <h2>Active Service Bookings</h2>
                <button
                    className="add-booking-btn"
                    onClick={() => setShowForm(true)}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    New Booking
                </button>
            </div>

            <div className="bookings-grid">
                {bookings.map(booking => (
                    <div key={booking.id} className="booking-card">
                        <div className="booking-card-header">
                            <span className="booking-type-tag" style={{ background: `${getTypeColor(booking.type)}15`, color: getTypeColor(booking.type), borderRadius: '6px' }}>
                                {booking.type}
                            </span>
                            <span className={`badge ${booking.status === 'confirmed' ? 'luxury-badge-success' :
                                booking.status === 'pending' ? 'luxury-badge-warning' : 'luxury-badge-error'
                                }`}>
                                {booking.status.toUpperCase()}
                            </span>
                        </div>
                        <div className="booking-card-body">
                            <div className="guest-name">{booking.guest}</div>
                            <div className="booking-time">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                {booking.time}
                            </div>
                            <div className="booking-details">
                                <div className="detail-item">
                                    <span>Room:</span>
                                    <span>{booking.room}</span>
                                </div>
                                <div className="detail-item">
                                    <span>Guests:</span>
                                    <span>{booking.people} Persons</span>
                                </div>
                            </div>
                        </div>
                        <div className="booking-card-footer">
                            {booking.status !== 'cancelled' && (
                                <>
                                    <button
                                        className="action-btn btn-cancel"
                                        onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                    >
                                        Cancel
                                    </button>
                                    {booking.status === 'pending' && (
                                        <button
                                            className="action-btn btn-confirm"
                                            onClick={() => handleStatusUpdate(booking.id, 'confirmed')}
                                        >
                                            Confirm
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {showForm && (
                <div className="modal-overlay">
                    <div className="booking-form-modal">
                        <div className="modal-header">
                            <h3>New Service Booking</h3>
                            <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
                        </div>
                        <form onSubmit={handleAddBooking}>
                            <div className="form-group">
                                <label>Guest Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.guest}
                                    onChange={(e) => setFormData({ ...formData, guest: e.target.value })}
                                    placeholder="e.g. John Doe"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Room Number</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.room}
                                        onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                                        placeholder="e.g. 304"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>People</label>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={formData.people}
                                        onChange={(e) => setFormData({ ...formData, people: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Service Type</label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                >
                                    <option>Spa session</option>
                                    <option>City Tour</option>
                                    <option>Restaurant Table</option>
                                    <option>Airport Transfer</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Date & Time</label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                />
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                                <button type="submit" className="luxury-button">Create Booking</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LocalBookings;
