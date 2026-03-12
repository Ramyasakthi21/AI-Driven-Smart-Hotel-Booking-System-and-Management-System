import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../../../services/api';
import { FaStar, FaUsers, FaBed, FaArrowRight, FaMagic, FaHeart } from 'react-icons/fa';
import './RecommendedRooms.css';

const RecommendedRooms = ({ onBookClick }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPersonalized, setIsPersonalized] = useState(false);

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            const response = await customerAPI.getRecommendations({ top_n: 5 });
            setRecommendations(response.data.recommendations || []);
            setIsPersonalized(response.data.is_personalized);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching recommendations:', error);
            setLoading(false);
        }
    };

    const handleBookClick = (room) => {
        // Track interaction
        trackInteraction(room.id, 'clicked');

        // Call parent handler
        if (onBookClick) {
            onBookClick(room);
        }
    };

    const trackInteraction = async (roomId, action) => {
        try {
            await customerAPI.trackRecommendationFeedback({ room_id: roomId, action });
        } catch (error) {
            console.error('Error tracking interaction:', error);
        }
    };

    const parseAmenities = (amenitiesStr) => {
        try {
            return JSON.parse(amenitiesStr || '[]');
        } catch {
            return [];
        }
    };

    if (loading) {
        return (
            <div className="recommendations-loading">
                <div className="loading-spinner"></div>
                <p>Finding perfect rooms for you...</p>
            </div>
        );
    }

    if (recommendations.length === 0) {
        return null;
    }

    return (
        <div className="room-recommendations">
            <div className="recommendations-header">
                <div className="header-content">
                    {isPersonalized ? (
                        <>
                            <FaMagic className="header-icon sparkle" />
                            <h2>Recommended for You</h2>
                            <p>Based on your booking history and preferences</p>
                        </>
                    ) : (
                        <>
                            <FaHeart className="header-icon popular" />
                            <h2>Popular Rooms</h2>
                            <p>Top choices among our guests</p>
                        </>
                    )}
                </div>
            </div>

            <div className="recommendations-grid">
                {recommendations.map((room, index) => (
                    <div
                        key={room.id}
                        className="recommendation-card"
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        {index === 0 && isPersonalized && (
                            <div className="top-pick-badge">
                                <FaStar /> Top Pick
                            </div>
                        )}

                        <div className="room-image-container">
                            <img
                                src={room.image_url || '/placeholder-room.jpg'}
                                alt={room.room_type}
                                className="room-image"
                                onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/400x250/854d0e/ffffff?text=Room+Image';
                                }}
                            />
                            <div className="room-type-badge">{room.room_type}</div>
                        </div>

                        <div className="room-details">
                            <div className="room-header">
                                <h3>{room.room_number}</h3>
                                <div className="room-price">
                                    <span className="currency">₹</span>
                                    <span className="amount">{room.price.toLocaleString()}</span>
                                    <span className="period">/night</span>
                                </div>
                            </div>

                            {room.explanation && (
                                <div className="recommendation-reason">
                                    <FaMagic className="reason-icon" />
                                    <span>{room.explanation}</span>
                                </div>
                            )}

                            <p className="room-description">{room.description}</p>

                            <div className="room-meta">
                                <div className="meta-item">
                                    <FaUsers />
                                    <span>Up to {room.capacity} guests</span>
                                </div>
                                <div className="meta-item">
                                    <FaBed />
                                    <span>Floor {room.floor}</span>
                                </div>
                            </div>

                            {parseAmenities(room.amenities).length > 0 && (
                                <div className="room-amenities">
                                    {parseAmenities(room.amenities).slice(0, 3).map((amenity, idx) => (
                                        <span key={idx} className="amenity-tag">
                                            {amenity}
                                        </span>
                                    ))}
                                    {parseAmenities(room.amenities).length > 3 && (
                                        <span className="amenity-tag more">
                                            +{parseAmenities(room.amenities).length - 3} more
                                        </span>
                                    )}
                                </div>
                            )}

                            <button
                                className="book-now-btn"
                                onClick={() => handleBookClick(room)}
                            >
                                Book Now
                                <FaArrowRight className="btn-icon" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RecommendedRooms;
