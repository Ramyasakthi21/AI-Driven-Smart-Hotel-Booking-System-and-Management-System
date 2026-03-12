import React from 'react';
import '../Customer.css';

const BookingDetails = ({ booking, onClose, onCancel }) => {
    if (!booking) return null;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const isCancellable = booking.status === 'pending' || booking.status === 'confirmed';
    const canCancel = isCancellable && new Date(booking.check_in_date) > new Date();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="luxury-card modal-content details-modal" style={{ maxWidth: '700px' }} onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="header-info">
                        <h2>Booking details</h2>
                        <span className="booking-id-tag">ID: #{booking.booking_id}</span>
                    </div>
                    <button className="close-button" onClick={onClose}>&times;</button>
                </div>

                <div className="modal-body">
                    <div className="details-grid">
                        <div className="details-section">
                            <h4>Stay Information</h4>
                            <p><strong>Room:</strong> {booking.room_type} (Room {booking.room_number})</p>
                            <p><strong>Check-in:</strong> {formatDate(booking.check_in_date)}</p>
                            <p><strong>Check-out:</strong> {formatDate(booking.check_out_date)}</p>
                            <p><strong>Guests:</strong> {booking.num_guests} guests</p>
                        </div>

                        <div className="details-section">
                            <h4>Payment Summary</h4>
                            <p><strong>Total Amount:</strong> ₹{booking.total_amount}</p>
                            <p><strong>Payment Status:</strong> <span className={`status-badge ${booking.payment_status}`}>{booking.payment_status}</span></p>
                            <p><strong>Booking Status:</strong> <span className={`booking-status ${booking.status.toLowerCase()}`}>{booking.status}</span></p>
                        </div>
                    </div>

                    {booking.special_requests && (
                        <div className="details-section requests-section">
                            <h4>Special Requests</h4>
                            <p className="request-text">"{booking.special_requests}"</p>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <div className="footer-actions-left">
                        {canCancel && (
                            <button className="btn-cancel" onClick={() => onCancel(booking)}>
                                Cancel Booking
                            </button>
                        )}
                    </div>
                    <div className="footer-actions-right">
                        <button className="luxury-button secondary" onClick={onClose}>
                            Close
                        </button>
                        {booking.payment_status === 'pending' && (
                            <button className="luxury-button">
                                Pay Now
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingDetails;
