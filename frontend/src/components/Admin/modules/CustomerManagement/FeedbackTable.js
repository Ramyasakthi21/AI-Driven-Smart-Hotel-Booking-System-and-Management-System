import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import './CustomerManagement.css'; // Reuse existing styles or create new

const FeedbackTable = () => {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterRating, setFilterRating] = useState('');
    const [filterCategory, setFilterCategory] = useState('');

    useEffect(() => {
        fetchFeedback();
    }, [filterRating, filterCategory]);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterRating) params.rating = filterRating;
            if (filterCategory) params.category = filterCategory;

            const response = await adminAPI.getAllFeedback(params);
            setFeedback(response.data.feedback || []);
            setError(null);
        } catch (err) {
            setError('Failed to load feedback');
            console.error(err);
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
        <div className="feedback-section">
            <div className="table-controls">
                <select
                    value={filterRating}
                    onChange={(e) => setFilterRating(e.target.value)}
                    className="admin-select"
                >
                    <option value="">All Ratings</option>
                    {[5, 4, 3, 2, 1].map(r => (
                        <option key={r} value={r}>{r} Stars</option>
                    ))}
                </select>

                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="admin-select"
                >
                    <option value="">All Categories</option>
                    <option value="General">General</option>
                    <option value="Room Experience">Room Experience</option>
                    <option value="Staff Service">Staff Service</option>
                    <option value="Cleanliness">Cleanliness</option>
                    <option value="Payment & Booking">Payment & Booking</option>
                </select>

                <button onClick={() => { setFilterRating(''); setFilterCategory(''); }} className="btn-secondary">
                    Clear Filters
                </button>
            </div>

            {loading ? (
                <div className="loading-state">Loading feedback...</div>
            ) : error ? (
                <div className="error-state">{error}</div>
            ) : feedback.length === 0 ? (
                <div className="empty-state">No feedback found matching your filters.</div>
            ) : (
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Booking ID</th>
                                <th>Rating</th>
                                <th>Category</th>
                                <th>Comments</th>
                            </tr>
                        </thead>
                        <tbody>
                            {feedback.map((item) => (
                                <tr key={item.id}>
                                    <td>{formatDate(item.created_at)}</td>
                                    <td>{item.customer_name}</td>
                                    <td>{item.booking_id || '-'}</td>
                                    <td>
                                        <div className="rating-display">
                                            {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-category-${item.category?.toLowerCase().replace(/\s+/g, '-') || 'general'}`}>
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="comment-cell" title={item.comment}>
                                        {item.comment}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default FeedbackTable;
