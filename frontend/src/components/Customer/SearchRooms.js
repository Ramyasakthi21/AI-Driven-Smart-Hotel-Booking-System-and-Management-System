import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerAPI, paymentAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PaymentSummary from './modules/Payment/PaymentSummary';
import PaymentMethodSelector from './modules/Payment/PaymentMethodSelector';
import PaymentStatus from './modules/Payment/PaymentStatus';
import RecommendedRooms from './modules/Recommendations/RecommendedRooms';
import ServiceRecommendations from './modules/Recommendations/ServiceRecommendations';
import './Customer.css';

const SearchRooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [filters, setFilters] = useState({
        room_type: '',
        min_price: '',
        max_price: '',
        check_in: '',
        check_out: '',
    });
    const navigate = useNavigate();
    const { success, error, warning } = useToast();

    // Booking Modal States
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [numGuests, setNumGuests] = useState(1);
    const [travelType, setTravelType] = useState('Leisure');
    const [specialRequests, setSpecialRequests] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState(null);

    // Payment Flow States
    const [bookingStep, setBookingStep] = useState('form'); // form, payment, status
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, success, failure
    const [transactionId, setTransactionId] = useState(null);

    useEffect(() => {
        searchRooms();
    }, []);

    const searchRooms = async () => {
        setLoading(true);
        try {
            const params = {};
            Object.keys(filters).forEach(key => {
                if (filters[key]) params[key] = filters[key];
            });

            const response = await customerAPI.searchRooms(params);
            setRooms(response.data.rooms);
        } catch (err) {
            console.error('Error searching rooms:', err);
            const errorMsg = err.response?.data?.error || 'Failed to search rooms';
            // Only show toast if it's not a general load error
            if (errorMsg !== 'Failed to search rooms') {
                error(errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        searchRooms();
    };

    const handleBookClick = (room) => {
        if (!filters.check_in || !filters.check_out) {
            warning('Please select check-in and check-out dates first');
            return;
        }
        setSelectedRoom(room);
        setNumGuests(1);
        setIsBookingModalOpen(true);
        setBookingStep('form');
        setPaymentStatus('idle');
        setBookingSuccess(null);
    };

    const getNights = () => {
        if (!filters.check_in || !filters.check_out) return 0;
        const start = new Date(filters.check_in);
        const end = new Date(filters.check_out);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays || 1;
    };

    const calculateTotal = () => {
        if (!selectedRoom || !filters.check_in || !filters.check_out) return 0;
        const start = new Date(filters.check_in);
        const end = new Date(filters.check_out);
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        return selectedRoom.price * (nights > 0 ? nights : 1);
    };

    const handleConfirmBooking = async () => {
        if (numGuests > selectedRoom.capacity) {
            warning(`Maximum capacity for this room is ${selectedRoom.capacity}`);
            return;
        }

        setBookingLoading(true);
        try {
            const bookingData = {
                room_id: selectedRoom.id,
                check_in_date: filters.check_in,
                check_out_date: filters.check_out,
                num_guests: numGuests,
                travel_type: travelType,
                special_requests: specialRequests
            };

            const response = await customerAPI.createBooking(bookingData);
            setBookingSuccess(response.data.booking);
            setBookingStep('upsell');
            // Refresh rooms list
            searchRooms();
        } catch (err) {
            console.error('Error creating booking:', err);
            error(err.response?.data?.error || 'Failed to create booking');
        } finally {
            setBookingLoading(false);
        }
    };

    const handleProcessPayment = async () => {
        setPaymentStatus('processing');
        try {
            // 1. Initiate Payment
            const initiateRes = await paymentAPI.initiate({
                booking_id: bookingSuccess.id,
                payment_method: paymentMethod
            });

            // Simulate a slight delay for gateway processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // 2. Verify Payment (simulating success)
            const verifyRes = await paymentAPI.verify({
                transaction_id: initiateRes.data.transaction_id,
                success: true
            });

            setTransactionId(initiateRes.data.transaction_id);
            setPaymentStatus('success');
            setBookingStep('status');
            success('Payment successful! Your booking is confirmed.');
        } catch (err) {
            console.error('Payment error:', err);
            setPaymentStatus('failure');
            setBookingStep('status');
            error(err.response?.data?.error || 'Payment failed. Please try again.');
        }
    };

    const handleRetryPayment = () => {
        setBookingStep('payment');
        setPaymentStatus('idle');
    };

    const closeModal = () => {
        setIsBookingModalOpen(false);
        setSelectedRoom(null);
        setBookingSuccess(null);
        setSpecialRequests('');
    };

    return (
        <div className="search-rooms-page">
            <RecommendedRooms onBookClick={handleBookClick} />
            <ServiceRecommendations />
            <div className="search-section" id="room-search-section">
                <h2>Find Your Perfect Room</h2>
                <form onSubmit={handleSearch} className="search-form">
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', alignItems: 'end' }}>
                        <div className="form-group">
                            <label>Check-in Date</label>
                            <input
                                type="date"
                                name="check_in"
                                value={filters.check_in}
                                onChange={handleFilterChange}
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Check-out Date</label>
                            <input
                                type="date"
                                name="check_out"
                                value={filters.check_out}
                                onChange={handleFilterChange}
                                min={filters.check_in || new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Room Type</label>
                            <select
                                name="room_type"
                                value={filters.room_type}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Types</option>
                                <option value="Single">Single</option>
                                <option value="Double">Double</option>
                                <option value="Suite">Suite</option>
                                <option value="Deluxe">Deluxe</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Max Price</label>
                            <input
                                type="number"
                                name="max_price"
                                value={filters.max_price}
                                onChange={handleFilterChange}
                                placeholder="₹15000"
                            />
                        </div>

                        <button type="submit" className="btn-search" disabled={loading}>
                            {loading ? 'Searching...' : 'Search Available'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="rooms-section">
                <h3>Available Rooms ({rooms.length})</h3>

                {loading ? (
                    <div className="loading" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-primary)' }}>
                        Loading rooms...
                    </div>
                ) : rooms.length === 0 ? (
                    <div className="no-rooms-luxury luxury-card" style={{ textAlign: 'center', padding: '60px 40px', background: '#fff' }}>
                        <div style={{ fontSize: '48px', marginBottom: '20px', opacity: 0.5 }}>🏨</div>
                        <h4 style={{ color: 'var(--color-primary)', fontSize: '20px', marginBottom: '10px' }}>No Rooms Available</h4>
                        <p style={{ color: 'var(--color-text-muted)', maxWidth: '400px', margin: '0 auto' }}>
                            We couldn't find any rooms matching your criteria for the selected dates.
                            Try searching with different dates or room types.
                        </p>
                    </div>
                ) : (
                    <div className="rooms-grid">
                        {rooms.map(room => (
                            <div key={room.id} className="room-card">
                                <div className="room-image">
                                    {room.image_url ? (
                                        <img src={room.image_url} alt={room.room_type} />
                                    ) : (
                                        <div className="placeholder-image" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', fontSize: '40px' }}>🏨</div>
                                    )}
                                </div>
                                <div className="room-details">
                                    <h4 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{room.room_type} - Room {room.room_number}</h4>
                                    <p className="room-description" style={{ fontSize: '14px', color: 'var(--color-text-body)', height: '40px', overflow: 'hidden', marginBottom: '16px' }}>
                                        {room.description || 'Experience comfort and style in our carefully curated rooms.'}
                                    </p>
                                    <div className="room-info" style={{ marginBottom: '20px', fontSize: '14px' }}>
                                        <span>👥 Capacity: {room.capacity} Persons</span>
                                    </div>
                                    <div className="room-footer">
                                        <span className="room-price">₹{room.price}<small style={{ fontWeight: 500, opacity: 0.7 }}>/night</small></span>
                                        <button
                                            onClick={() => handleBookClick(room)}
                                            className="btn-book"
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Booking Confirmation Modal */}
            {isBookingModalOpen && (
                <div className="modal-overlay">
                    <div className="luxury-card modal-content" style={{ maxWidth: bookingStep === 'form' ? '550px' : '700px' }}>
                        {bookingStep === 'form' && !bookingSuccess ? (
                            <>
                                <div className="modal-header">
                                    <h2>Confirm Your Stay</h2>
                                    <button className="close-button" onClick={closeModal}>&times;</button>
                                </div>
                                <div className="modal-body">
                                    <div className="booking-summary" style={{ marginBottom: '24px', padding: '15px', background: '#f8f2e0', borderRadius: '8px', border: '1px solid rgba(133, 77, 14, 0.1)' }}>
                                        <p><strong>Room:</strong> {selectedRoom.room_type} (Capacity: {selectedRoom.capacity})</p>
                                        <p><strong>Dates:</strong> {filters.check_in} to {filters.check_out}</p>
                                        <p style={{ fontSize: '18px', marginTop: '10px' }}><strong>Total: ₹{calculateTotal()}</strong></p>
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '20px' }}>
                                        <label>Number of Guests</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max={selectedRoom.capacity}
                                            value={numGuests}
                                            onChange={(e) => setNumGuests(parseInt(e.target.value))}
                                            required
                                        />
                                        <small style={{ color: 'var(--color-text-muted)' }}>Max capacity: {selectedRoom.capacity}</small>
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '20px' }}>
                                        <label>Travel Type</label>
                                        <select
                                            value={travelType || 'Leisure'}
                                            onChange={(e) => setTravelType(e.target.value)}
                                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
                                        >
                                            <option value="Leisure">Leisure 🌴</option>
                                            <option value="Business">Business 💼</option>
                                            <option value="Luxury">Luxury ✨</option>
                                            <option value="Budget">Budget 🏷️</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Special Requests (Optional)</label>
                                        <textarea
                                            placeholder="Do you have any special requirements?"
                                            value={specialRequests}
                                            onChange={(e) => setSpecialRequests(e.target.value)}
                                            style={{ height: '80px', paddingTop: '10px' }}
                                        ></textarea>
                                    </div>

                                    {/* Room Details Add-ons (Small version) */}
                                    <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                                        <h4 style={{ marginBottom: '10px' }}>Suggested Add-Ons for This Stay</h4>
                                        <p style={{ fontSize: '12px', color: '#666' }}>Small extras to make your stay special.</p>
                                        {/* We'll use a simplified list or just point that they can add later in the next step */}
                                    </div>
                                </div>
                                <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    <button className="luxury-button secondary" onClick={closeModal}>
                                        Cancel
                                    </button>
                                    <button
                                        className="luxury-button"
                                        onClick={handleConfirmBooking}
                                        disabled={bookingLoading}
                                    >
                                        {bookingLoading ? 'Processing...' : 'Proceed to Enhancements'}
                                    </button>
                                </div>
                            </>
                        ) : bookingStep === 'upsell' ? (
                            <>
                                <div className="modal-header">
                                    <h2>🎁 Enhance Your Stay</h2>
                                    <button className="close-button" onClick={closeModal}>&times;</button>
                                </div>
                                <div className="modal-body">
                                    <div className="upsell-container">
                                        <ServiceRecommendations
                                            bookingId={bookingSuccess?.id}
                                            title="Special Offers for You"
                                            onServiceAdded={(newTotal) => {
                                                setBookingSuccess({
                                                    ...bookingSuccess,
                                                    total_amount: newTotal
                                                });
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    <button className="luxury-button secondary" onClick={() => setBookingStep('payment')}>
                                        Skip to Payment
                                    </button>
                                    <button
                                        className="luxury-button"
                                        onClick={() => setBookingStep('payment')}
                                    >
                                        Proceed to Payment
                                    </button>
                                </div>
                            </>
                        ) : bookingStep === 'payment' ? (
                            <>
                                <div className="modal-header">
                                    <h2>Secure Payment</h2>
                                    <button className="close-button" onClick={closeModal}>&times;</button>
                                </div>
                                <div className="modal-body">
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                                        <div>
                                            <PaymentSummary
                                                roomPrice={selectedRoom.price}
                                                numNights={getNights()}
                                                taxes={12}
                                            />
                                            <div className="booking-info-mini" style={{ padding: '15px', background: '#f8fafc', borderRadius: '8px', fontSize: '14px' }}>
                                                <p style={{ margin: '0 0 5px 0' }}><strong>Booking ID:</strong> {bookingSuccess.booking_id}</p>
                                                <p style={{ margin: 0 }}><strong>Dates:</strong> {filters.check_in} to {filters.check_out}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <PaymentMethodSelector
                                                selectedMethod={paymentMethod}
                                                onSelect={setPaymentMethod}
                                            />
                                            <div className="security-note" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: '#ecfdf5', borderRadius: '8px', color: '#065f46', fontSize: '13px' }}>
                                                <span>🔒</span>
                                                <span>Your payment is secured with enterprise-grade encryption. We never store your card details.</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                    <button className="luxury-button secondary" onClick={closeModal}>
                                        Cancel
                                    </button>
                                    <button
                                        className="luxury-button"
                                        onClick={handleProcessPayment}
                                        disabled={paymentStatus === 'processing'}
                                    >
                                        {paymentStatus === 'processing' ? 'Processing...' : `Pay ₹${calculateTotal().toFixed(2)}`}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="status-container">
                                <PaymentStatus
                                    status={paymentStatus === 'success' ? 'success' : 'failure'}
                                    transactionId={transactionId}
                                    onRetry={handleRetryPayment}
                                    onViewBookings={() => navigate('/customer/bookings')}
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchRooms;
