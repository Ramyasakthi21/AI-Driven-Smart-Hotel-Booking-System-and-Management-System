import React from 'react';
import '../Customer.css';

const CancelBookingModal = ({ booking, isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="luxury-card modal-content" style={{ maxWidth: '500px' }}>
                <div className="modal-header">
                    <h2>Cancel Booking</h2>
                    <button className="close-button" onClick={onClose}>&times;</button>
                </div>

                <div className="modal-body" style={{ padding: '20px 0' }}>
                    <p>Are you sure you want to cancel your booking for <strong>{booking.room_type}</strong>?</p>

                    <div className="policy-note" style={{
                        marginTop: '20px',
                        padding: '15px',
                        backgroundColor: '#fffbeb',
                        borderLeft: '4px solid #f59e0b',
                        borderRadius: '4px',
                        fontSize: '14px'
                    }}>
                        <strong>Cancellation Policy:</strong>
                        <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                            <li>Cancellations are only allowed before the check-in date.</li>
                            <li>Refunds (if applicable) will be processed within 5-7 business days.</li>
                            <li>Once cancelled, this action cannot be undone.</li>
                        </ul>
                    </div>
                </div>

                <div className="modal-footer" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button className="luxury-button secondary" onClick={onClose}>
                        Keep Booking
                    </button>
                    <button className="btn-cancel" onClick={() => onConfirm(booking.id)} style={{ padding: '10px 24px' }}>
                        Confirm Cancellation
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CancelBookingModal;
