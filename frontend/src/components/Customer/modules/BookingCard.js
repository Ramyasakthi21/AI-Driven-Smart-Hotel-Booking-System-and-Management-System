import React from 'react';
import '../Customer.css';

const BookingCard = ({ booking, onCancel, onViewDetails, onPay, onViewInvoice }) => {
    const {
        booking_id,
        room_type,
        room_number,
        check_in_date,
        check_out_date,
        status,
        total_amount
    } = booking;

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    const isCancellable = status === 'pending' || status === 'confirmed';
    const canCancel = isCancellable && new Date(check_in_date) > new Date();

    return (
        <div className="booking-card luxury-card">
            <div className="booking-card-main">
                <div className="booking-card-left">
                    <div className="booking-id">Booking #{booking_id}</div>
                    <div className={`luxury-badge luxury-badge-${status.toLowerCase() === 'completed' || status.toLowerCase() === 'confirmed' ? 'success' : status.toLowerCase() === 'pending' ? 'warning' : 'info'}`}>
                        {status}
                    </div>
                </div>

                <div className="booking-card-info">
                    <div className="info-group">
                        <span className="info-label">Room</span>
                        <span className="info-value">{room_type} — Room {room_number}</span>
                    </div>
                    <div className="info-group">
                        <span className="info-label">Dates</span>
                        <span className="info-value">{formatDate(check_in_date)} – {formatDate(check_out_date)}</span>
                    </div>
                    <div className="info-group text-primary">
                        <span className="info-label">Total Price</span>
                        <span className="info-value price-tag">₹{total_amount}</span>
                    </div>
                </div>

                <div className="booking-card-actions">
                    <button
                        className="luxury-button-secondary"
                        onClick={() => onViewDetails(booking)}
                    >
                        View Details
                    </button>

                    {canCancel && (
                        <button
                            className="luxury-button-danger"
                            onClick={() => onCancel(booking)}
                        >
                            Cancel
                        </button>
                    )}

                    {status === 'pending' && (
                        <button
                            className="luxury-button"
                            onClick={() => onPay(booking)}
                        >
                            Pay Now
                        </button>
                    )}

                    {booking.payment_status === 'completed' && (
                        <button
                            className="luxury-button-outline"
                            onClick={() => onViewInvoice(booking)}
                        >
                            Invoice
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingCard;
