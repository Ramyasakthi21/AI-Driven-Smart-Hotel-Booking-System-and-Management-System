import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const GuestCheckIn = () => {
    const { success, error: toastError } = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTodayCheckins();
    }, []);

    const fetchTodayCheckins = async () => {
        try {
            const response = await staffAPI.getTodayCheckins();
            setBookings(response.data.bookings || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching check-ins:', error);
            setLoading(false);
        }
    };

    const handleCheckIn = async (bookingId) => {
        try {
            await staffAPI.checkinBooking(bookingId);
            success('Guest checked in successfully!');
            fetchTodayCheckins(); // Refresh list
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to check in guest');
        }
    };

    if (loading) return <div className="loading">Loading check-ins...</div>;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>Guest Check-in</h2>
                        <p style={{ color: 'var(--text-tertiary)' }}>Process arrivals for today</p>
                    </div>
                    <div className="badge luxury-badge-info">{bookings.length} Guests Arriving</div>
                </div>

                {bookings.length === 0 ? (
                    <div className="empty-state">
                        <p>No pending check-ins for today.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Guest Name</th>
                                    <th>Room Type</th>
                                    <th>Stay Duration</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map(booking => (
                                    <tr key={booking.id}>
                                        <td className="font-mono">{booking.booking_id}</td>
                                        <td className="font-semibold">{booking.customer_name}</td>
                                        <td>{booking.room?.room_type || 'Standard'}</td>
                                        <td>{booking.check_in_date} to {booking.check_out_date}</td>
                                        <td>
                                            <button
                                                className="luxury-button"
                                                onClick={() => handleCheckIn(booking.id)}
                                                style={{ padding: '8px 16px', fontSize: '13px' }}
                                            >
                                                Process Check-in
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GuestCheckIn;
