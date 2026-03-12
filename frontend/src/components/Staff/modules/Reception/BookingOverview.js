import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import '../Dashboard/Dashboard.css';

const BookingOverview = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, [filter]);

    const fetchBookings = async () => {
        try {
            const params = filter !== 'all' ? { status: filter } : {};
            const response = await staffAPI.getBookings(params);
            setBookings(response.data.bookings || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            confirmed: 'luxury-badge-success',
            pending: 'luxury-badge-warning',
            cancelled: 'luxury-badge-error',
            checked_in: 'luxury-badge-info',
            checked_out: 'luxury-badge-info' // Or grey
        };
        return <span className={`badge ${styles[status] || 'luxury-badge-info'}`}>{status.replace('_', ' ').toUpperCase()}</span>;
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>All Bookings</h2>

                    <div className="filter-tabs" style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                        {['all', 'confirmed', 'pending', 'checked_in', 'checked_out'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`filter-btn ${filter === status ? 'active' : ''}`}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    border: '1px solid var(--border-light)',
                                    background: filter === status ? 'var(--gold-primary)' : 'transparent',
                                    color: filter === status ? 'white' : 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    textTransform: 'capitalize',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {status.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="loading">Loading bookings...</div>
                ) : bookings.length === 0 ? (
                    <div className="empty-state">No bookings found.</div>
                ) : (
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Guest</th>
                                    <th>Room</th>
                                    <th>Dates</th>
                                    <th>Status</th>
                                    <th>Payment</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map(booking => (
                                    <tr key={booking.id}>
                                        <td className="font-mono">#{booking.booking_id}</td>
                                        <td className="font-semibold">{booking.customer_name}</td>
                                        <td>{booking.room_id ? `Room ${booking.room_id}` : 'Unassigned'}</td>
                                        <td>{booking.check_in_date} - {booking.check_out_date}</td>
                                        <td>{getStatusBadge(booking.status)}</td>
                                        <td>
                                            <span style={{ color: booking.payment_status === 'completed' ? 'var(--status-success)' : 'var(--status-error)' }}>
                                                {booking.payment_status?.toUpperCase()}
                                            </span>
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

export default BookingOverview;
