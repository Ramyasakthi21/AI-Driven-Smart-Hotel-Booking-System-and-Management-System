import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../../../services/api';
import './FeedbackForm.css';

const FeedbackForm = () => {
    const [rating, setRating] = useState(0);
    const [category, setCategory] = useState('General');
    const [comment, setComment] = useState('');
    const [bookings, setBookings] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const [feedbackHistory, setFeedbackHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    useEffect(() => {
        fetchRecentBookings();
        fetchFeedbackHistory();
    }, []);

    const fetchRecentBookings = async () => {
        try {
            const response = await customerAPI.getMyBookings();
            setBookings(response.data.bookings || []);
        } catch (err) {
            console.error('Error fetching bookings:', err);
        }
    };

    const fetchFeedbackHistory = async () => {
        setHistoryLoading(true);
        try {
            const response = await customerAPI.getMyFeedback();
            setFeedbackHistory(response.data.feedback || []);
        } catch (err) {
            console.error('Error fetching feedback history:', err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        if (rating === 0) {
            setError('Please select a rating');
            setLoading(false);
            return;
        }

        try {
            const data = {
                rating,
                category,
                comment,
                booking_id: selectedBooking || null
            };

            await customerAPI.submitFeedback(data);
            setSuccess(true);
            setRating(0);
            setCategory('General');
            setComment('');
            setSelectedBooking('');
            fetchFeedbackHistory(); // Refresh history
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit feedback');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const normalizedDate = (dateString.includes('T') && !dateString.includes('Z') && !dateString.includes('+'))
            ? dateString + 'Z'
            : dateString;
        const date = new Date(normalizedDate);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    return (
        <div className="feedback-page-container">
            <div className="feedback-form-container luxury-card">
                <h3>We Value Your Feedback</h3>

                {success && (
                    <div className="feedback-success">
                        ✓ Feedback submitted successfully! Thank you.
                    </div>
                )}

                {error && <div className="feedback-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Rate your experience</label>
                        <div className="star-rating">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    className={`star ${star <= rating ? 'filled' : ''}`}
                                    onClick={() => setRating(star)}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="luxury-input"
                        >
                            <option value="General">General</option>
                            <option value="Room Experience">Room Experience</option>
                            <option value="Staff Service">Staff Service</option>
                            <option value="Cleanliness">Cleanliness</option>
                            <option value="Payment & Booking">Payment & Booking</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Related Booking (Optional)</label>
                        <select
                            value={selectedBooking}
                            onChange={(e) => setSelectedBooking(e.target.value)}
                            className="luxury-input"
                        >
                            <option value="">Select a booking...</option>
                            {bookings.map(b => (
                                <option key={b.id} value={b.id}>
                                    {b.booking_id} - {b.room_type} ({new Date(b.check_in_date).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Comments</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Tell us more about your experience..."
                            rows={4}
                            className="luxury-input"
                            required
                        />
                    </div>

                    <button type="submit" className="luxury-button" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                </form>
            </div>

            <div className="feedback-history-container luxury-card">
                <h3>My Feedback History</h3>

                {historyLoading ? (
                    <div className="history-loading">Loading your history...</div>
                ) : feedbackHistory.length === 0 ? (
                    <div className="empty-history">You haven't submitted any feedback yet.</div>
                ) : (
                    <div className="history-list">
                        {feedbackHistory.map((item) => (
                            <div key={item.id} className="history-item">
                                <div className="history-item-header">
                                    <span className="history-category">{item.category}</span>
                                    <span className="history-date">
                                        {formatDate(item.created_at)}
                                    </span>
                                </div>
                                <div className="history-rating">
                                    {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                                </div>
                                <div className="history-comment">{item.comment}</div>
                                {item.booking_id && (
                                    <div className="history-booking">
                                        Booking: #{item.booking_id}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackForm;
