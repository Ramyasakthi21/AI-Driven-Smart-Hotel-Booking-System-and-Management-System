import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import InvoiceView from './modules/Payment/InvoiceView';
import LoadingSkeleton from './modules/LoadingSkeleton';
import EmptyState from './modules/EmptyState';
import './Customer.css';

const MyPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, completed, pending, failed
    const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
    const [currentInvoice, setCurrentInvoice] = useState(null);
    const { error } = useToast();

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const response = await paymentAPI.getMyPayments();
            setPayments(response.data.payments);
        } catch (err) {
            console.error('Error fetching payments:', err);
            error('Failed to load payment history');
        } finally {
            setLoading(false);
        }
    };

    const handleViewInvoice = async (payment) => {
        try {
            const response = await paymentAPI.getInvoice(payment.id);
            setCurrentInvoice(response.data.invoice);
            setIsInvoiceOpen(true);
        } catch (err) {
            console.error('Error fetching invoice:', err);
            error(err.response?.data?.error || 'Failed to load invoice');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return '#166534';
            case 'pending':
                return '#854d0e';
            case 'failed':
                return '#991b1b';
            default:
                return '#6b7280';
        }
    };

    const filteredPayments = payments.filter(payment => {
        if (filter === 'all') return true;
        return payment.payment_status === filter;
    });

    const totalPaid = payments
        .filter(p => p.payment_status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="my-payments-page">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                <div className="luxury-card" style={{ padding: '10px 20px', textAlign: 'right', display: 'inline-block' }}>
                    <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>Total Spent</p>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)' }}>₹{totalPaid.toFixed(2)}</p>
                </div>
            </div>

            {/* Filter Controls */}
            <div className="bookings-controls" style={{ marginBottom: '30px' }}>
                <div className="controls-row">
                    <div className="control-group">
                        <label>Filter by Status:</label>
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                            <option value="all">All Payments</option>
                            <option value="completed">Completed</option>
                            <option value="pending">Pending</option>
                            <option value="failed">Failed</option>
                        </select>
                    </div>
                    <div style={{ marginLeft: 'auto', color: 'var(--color-text-muted)', fontSize: '14px' }}>
                        Showing {filteredPayments.length} of {payments.length} payments
                    </div>
                </div>
            </div>

            {/* Payments List */}
            {loading ? (
                <LoadingSkeleton count={3} />
            ) : filteredPayments.length === 0 ? (
                <EmptyState
                    icon="💳"
                    title="No Payments Found"
                    message={filter === 'all' ? "You haven't made any payments yet." : `No ${filter} payments found.`}
                />
            ) : (
                <div className="luxury-card" style={{ padding: '0' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid #f1f5f9', background: '#f8fafc' }}>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Booking ID</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Room</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Dates</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Amount</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Method</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                                <th style={{ padding: '16px 24px', textAlign: 'right', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((payment) => (
                                <tr key={payment.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '20px 24px' }}>
                                        <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{payment.booking_id}</span>
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <div>
                                            <p style={{ margin: '0 0 4px 0', fontWeight: 600 }}>{payment.room_type}</p>
                                            <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>Room {payment.room_number}</p>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 24px', fontSize: '14px' }}>
                                        {formatDate(payment.check_in_date)} - {formatDate(payment.check_out_date)}
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <span style={{ fontWeight: 700, fontSize: '16px' }}>${payment.amount.toFixed(2)}</span>
                                    </td>
                                    <td style={{ padding: '20px 24px', fontSize: '14px', textTransform: 'capitalize' }}>
                                        {payment.payment_method || 'N/A'}
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <span style={{
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            background: `${getStatusColor(payment.payment_status)}15`,
                                            color: getStatusColor(payment.payment_status)
                                        }}>
                                            {payment.payment_status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                        {payment.payment_status === 'completed' && (
                                            <button
                                                className="luxury-button"
                                                onClick={() => handleViewInvoice(payment)}
                                                style={{ padding: '8px 16px', fontSize: '13px' }}
                                            >
                                                📄 Invoice
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Invoice View Modal */}
            {isInvoiceOpen && (
                <InvoiceView
                    invoice={currentInvoice}
                    onClose={() => setIsInvoiceOpen(false)}
                />
            )}
        </div>
    );
};

export default MyPayments;
