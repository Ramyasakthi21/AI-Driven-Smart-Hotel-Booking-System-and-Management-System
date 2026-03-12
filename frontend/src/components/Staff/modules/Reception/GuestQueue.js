import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import '../Dashboard/Dashboard.css';

const GuestQueue = () => {
    const { success, error: toastError } = useToast();
    const navigate = useNavigate();
    const [arrivals, setArrivals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchArrivals();
    }, []);

    const fetchArrivals = async () => {
        try {
            const response = await staffAPI.getTodayCheckins();
            setArrivals(response.data.bookings || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching arrivals:', error);
            setLoading(false);
        }
    };

    const handleCheckIn = async (bookingId) => {
        try {
            await staffAPI.checkinBooking(bookingId);
            success('Guest checked in successfully!');
            fetchArrivals();
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to check in guest');
        }
    };

    if (loading) return <div className="loading">Loading queue...</div>;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Guest Queue</h2>
                        <p className="module-subtitle">Today's expected arrivals and current status</p>
                    </div>
                    <div className="badge luxury-badge-info">{arrivals.length} Guests Expected</div>
                </div>

                {arrivals.length === 0 ? (
                    <div className="empty-state">
                        <p>No arrivals scheduled for today.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Booking ID</th>
                                    <th>Guest Name</th>
                                    <th>Room Assignment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {arrivals.map(booking => (
                                    <tr key={booking.id}>
                                        <td className="font-mono">{booking.booking_id}</td>
                                        <td className="font-semibold">{booking.customer_name}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                {booking.room_number ? (
                                                    <span className="badge luxury-badge-success">Room {booking.room_number}</span>
                                                ) : (
                                                    <span className="badge luxury-badge-warning">Unassigned</span>
                                                )}
                                                <button
                                                    className="btn-text"
                                                    style={{ fontSize: '12px', color: 'var(--gold-primary)', cursor: 'pointer', background: 'none', border: 'none', textDecoration: 'underline' }}
                                                    onClick={() => navigate('/staff/room-assignment', { state: { booking } })}
                                                >
                                                    {booking.room_id ? 'Change' : 'Assign'}
                                                </button>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${booking.status === 'confirmed' ? 'luxury-badge-info' : 'luxury-badge-success'}`}>
                                                {booking.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="luxury-button"
                                                disabled={!booking.room_id}
                                                onClick={() => handleCheckIn(booking.id)}
                                                style={{ padding: '8px 16px', fontSize: '13px', opacity: booking.room_id ? 1 : 0.5 }}
                                            >
                                                Check-in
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

export default GuestQueue;
