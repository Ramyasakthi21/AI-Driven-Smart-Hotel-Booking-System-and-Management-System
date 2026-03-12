import React from 'react';

const PaymentStatus = ({ status, transactionId, onRetry, onViewBookings }) => {
    if (status === 'success') {
        return (
            <div className="payment-status success" style={{ textAlign: 'center', padding: '30px' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>✔️</div>
                <h3 style={{ color: '#16a34a', marginBottom: '8px' }}>Payment Successful!</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px' }}>
                    Your booking has been confirmed. Transaction ID: <strong>{transactionId}</strong>
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button className="luxury-button" onClick={onViewBookings}>
                        Go to My Bookings
                    </button>
                </div>
            </div>
        );
    }

    if (status === 'failure') {
        return (
            <div className="payment-status failure" style={{ textAlign: 'center', padding: '30px' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>❌</div>
                <h3 style={{ color: '#dc2626', marginBottom: '8px' }}>Payment Failed</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
                    We couldn't process your payment. Please try again or use a different method.
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button className="luxury-button" onClick={onRetry}>
                        Retry Payment
                    </button>
                    <button className="luxury-button secondary" onClick={onViewBookings}>
                        View Details
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="payment-status pending" style={{ textAlign: 'center', padding: '30px' }}>
            <div className="spinner" style={{ margin: '0 auto 20px auto', width: '50px', height: '50px', border: '5px solid #f3f3f3', borderTop: '5px solid var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            <h3>Processing Payment...</h3>
            <p>Please do not refresh the page or close the window.</p>
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default PaymentStatus;
