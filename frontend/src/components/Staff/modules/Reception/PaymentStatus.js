import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const PaymentStatus = () => {
    const { error: toastError } = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const response = await staffAPI.getBookings({});
            setBookings(response.data.bookings || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching payments:', error);
            toastError('Failed to load payment data');
            setLoading(false);
        }
    };

    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        return booking.payment_status === filter;
    });

    const getPaymentBadge = (status) => {
        const badges = {
            completed: 'luxury-badge-success',
            pending: 'luxury-badge-warning',
            refunded: 'luxury-badge-error'
        };
        return badges[status] || 'luxury-badge-info';
    };

    if (loading) return <div className="loading">Loading payment data...</div>;

    const stats = {
        total: bookings.length,
        completed: bookings.filter(b => b.payment_status === 'completed').length,
        pending: bookings.filter(b => b.payment_status === 'pending').length,
        refunded: bookings.filter(b => b.payment_status === 'refunded').length
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Payment Status</h2>
                        <p className="module-subtitle">Track and monitor all booking payments</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
                    <div className="dashboard-card" style={{ textAlign: 'center', padding: '20px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--gold-primary)' }}>{stats.total}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Total Bookings</div>
                    </div>
                    <div className="dashboard-card" style={{ textAlign: 'center', padding: '20px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--status-success)' }}>{stats.completed}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Completed</div>
                    </div>
                    <div className="dashboard-card" style={{ textAlign: 'center', padding: '20px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--status-warning)' }}>{stats.pending}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Pending</div>
                    </div>
                    <div className="dashboard-card" style={{ textAlign: 'center', padding: '20px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--status-error)' }}>{stats.refunded}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Refunded</div>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="filter-tabs" style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                    {['all', 'completed', 'pending', 'refunded'].map(status => (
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
                            {status}
                        </button>
                    ))}
                </div>

                {/* Payments Table */}
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>Guest Name</th>
                                <th>Room</th>
                                <th>Amount</th>
                                <th>Payment Method</th>
                                <th>Payment Status</th>
                                <th>Booking Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBookings.map(booking => (
                                <tr key={booking.id}>
                                    <td className="font-mono">{booking.booking_id}</td>
                                    <td className="font-semibold">{booking.customer_name}</td>
                                    <td>{booking.room_number || 'Unassigned'}</td>
                                    <td className="font-semibold">${booking.total_amount?.toFixed(2)}</td>
                                    <td style={{ textTransform: 'capitalize' }}>{booking.payment_method || 'N/A'}</td>
                                    <td>
                                        <span className={`badge ${getPaymentBadge(booking.payment_status)}`}>
                                            {booking.payment_status?.toUpperCase() || 'UNKNOWN'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="badge luxury-badge-info">
                                            {booking.status?.toUpperCase()}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredBookings.length === 0 && (
                    <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                        <p>No bookings found with {filter} payment status.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentStatus;
