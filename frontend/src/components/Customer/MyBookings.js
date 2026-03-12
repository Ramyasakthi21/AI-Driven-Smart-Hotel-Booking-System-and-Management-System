import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import BookingCard from './modules/BookingCard';
import BookingDetails from './modules/BookingDetails';
import CancelBookingModal from './modules/CancelBookingModal';
import EmptyState from './modules/EmptyState';
import LoadingSkeleton from './modules/LoadingSkeleton';
import PaymentModal from './modules/Payment/PaymentModal';
import InvoiceView from './modules/Payment/InvoiceView';
import { paymentAPI } from '../../services/api';
import './Customer.css';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [order, setOrder] = useState('desc');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // UI States
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [bookingToCancel, setBookingToCancel] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

    // New Payment/Invoice States
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [bookingToPay, setBookingToPay] = useState(null);
    const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
    const [currentInvoice, setCurrentInvoice] = useState(null);

    const { success, error } = useToast();

    useEffect(() => {
        fetchBookings();
    }, [filter, sortBy, order]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const params = {
                status: filter,
                sort_by: sortBy,
                order: order
            };
            const response = await customerAPI.getMyBookings(params);
            setBookings(response.data.bookings);
            setCurrentPage(1); // Reset to first page on new fetch
        } catch (err) {
            console.error('Error fetching bookings:', err);
            error(err.response?.data?.error || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (booking) => {
        setSelectedBooking(booking);
        setIsDetailsOpen(true);
    };

    const handleCloseDetails = () => {
        setIsDetailsOpen(false);
        setSelectedBooking(null);
    };

    const handleCancelClick = (booking) => {
        setBookingToCancel(booking);
        setIsCancelModalOpen(true);
    };

    const handlePayClick = (booking) => {
        setBookingToPay(booking);
        setIsPaymentModalOpen(true);
    };

    const handleViewInvoice = async (booking) => {
        try {
            const response = await paymentAPI.getInvoice(booking.id);
            setCurrentInvoice(response.data.invoice);
            setIsInvoiceOpen(true);
        } catch (err) {
            console.error('Error fetching invoice:', err);
            error(err.response?.data?.error || 'Failed to load invoice');
        }
    };

    const handleConfirmCancel = async (bookingId) => {
        try {
            await customerAPI.cancelBooking(bookingId);
            setIsCancelModalOpen(false);
            setBookingToCancel(null);
            if (isDetailsOpen) setIsDetailsOpen(false);
            success('Booking cancelled successfully');
            fetchBookings();
        } catch (err) {
            console.error('Error cancelling booking:', err);
            error(err.response?.data?.error || 'Failed to cancel booking');
        }
    };

    const paginatedBookings = bookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(bookings.length / itemsPerPage);

    return (
        <div className="my-bookings-page">
            <div className="bookings-controls luxury-card">
                <div className="controls-row">
                    <div className="control-group">
                        <label>Filter by Status</label>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="">All Bookings</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="checked_in">Checked In</option>
                            <option value="checked_out">Checked Out</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="control-group">
                        <label>Sort by</label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="created_at">Booking Date</option>
                            <option value="check_in">Check-in Date</option>
                        </select>
                    </div>

                    <div className="control-group">
                        <label>Order</label>
                        <select
                            value={order}
                            onChange={(e) => setOrder(e.target.value)}
                        >
                            <option value="desc">Newest First</option>
                            <option value="asc">Oldest First</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingSkeleton />
            ) : bookings.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="bookings-container">
                    <div className="bookings-list">
                        {paginatedBookings.map(booking => (
                            <BookingCard
                                key={booking.id}
                                booking={booking}
                                onCancel={handleCancelClick}
                                onViewDetails={handleViewDetails}
                                onPay={handlePayClick}
                                onViewInvoice={handleViewInvoice}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="luxury-button-secondary pagination-btn"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                            >
                                Previous
                            </button>
                            <span className="page-info">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                className="luxury-button-secondary pagination-btn"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}



            {/* Modals */}
            <BookingDetails
                booking={isDetailsOpen ? selectedBooking : null}
                onClose={handleCloseDetails}
                onCancel={handleCancelClick}
            />

            <CancelBookingModal
                booking={bookingToCancel}
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={handleConfirmCancel}
            />

            {/* Payment Modal */}
            <PaymentModal
                isOpen={isPaymentModalOpen}
                booking={bookingToPay}
                onClose={() => setIsPaymentModalOpen(false)}
                onSuccess={fetchBookings}
            />

            {/* Invoice View */}
            {isInvoiceOpen && (
                <InvoiceView
                    invoice={currentInvoice}
                    onClose={() => setIsInvoiceOpen(false)}
                />
            )}
        </div>
    );
};

export default MyBookings;
