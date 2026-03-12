import React, { useState, useEffect } from 'react';
import { customerAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './ServiceRecommendations.css';

const ServiceRecommendations = ({ bookingId, title = "✨ Recommended Services For You", onServiceAdded }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const { success, error } = useToast();

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const response = await customerAPI.getServiceRecommendations();
            setRecommendations(response.data.recommendations);
        } catch (err) {
            console.error('Error fetching service recommendations:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddService = async (serviceId) => {
        if (!bookingId) {
            // If on search page without an active booking context
            const searchSection = document.getElementById('room-search-section');
            if (searchSection) {
                searchSection.scrollIntoView({ behavior: 'smooth' });
                success("Select a room first, and you can add this service during checkout! ✨");
            } else {
                error("Please select a booking or book a room to add services.");
            }
            return;
        }

        try {
            const response = await customerAPI.addServiceToBooking(bookingId, { service_id: serviceId });
            success("Service added to your booking! 🎁");
            if (onServiceAdded) {
                onServiceAdded(response.data.new_total);
            }
        } catch (err) {
            error(err.response?.data?.error || "Failed to add service");
        }
    };

    if (loading) return <div className="service-rec-loading">Discovering the best experiences for you...</div>;
    if (recommendations.length === 0) return null;

    return (
        <div className="service-recommendations-section luxury-card">
            <h3 className="section-title">{title}</h3>
            <p className="section-subtitle">Personalized based on your stay history</p>

            <div className="services-grid">
                {recommendations.map((rec) => (
                    <div key={rec.service.id} className="service-card">
                        <div className="service-image">
                            <div className="img-container" style={{ width: '100%', height: '100%', backgroundColor: '#f3f4f6', position: 'relative' }}>
                                <img
                                    src={rec.service.image_url}
                                    alt={rec.service.name}
                                    className="service-img-main"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        // Robust fallback chain: search-based placeholder if the specific one fails
                                        const category = rec.service.category.toLowerCase();
                                        const fallbacks = {
                                            spa: "https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?w=800",
                                            restaurant: "https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?w=800",
                                            upgrade: "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?w=800",
                                            checkout: "https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?w=800"
                                        };
                                        e.target.src = fallbacks[category] || "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?w=800";
                                    }}
                                />
                            </div>
                            <div className="ai-badge">AI Recommended</div>
                        </div>
                        <div className="service-content">
                            <div className="service-header">
                                <span className="service-category">{rec.service.category}</span>
                                <span className="service-price">₹{rec.service.price}</span>
                            </div>
                            <h4 className="service-name">{rec.service.name}</h4>
                            <p className="service-description">{rec.service.description}</p>
                            <p className="service-reason">{rec.reason}</p>

                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'auto' }}>
                                <button
                                    className="add-service-btn luxury-button"
                                    onClick={() => handleAddService(rec.service.id)}
                                    style={{ width: 'auto', minWidth: '140px', padding: '8px 24px' }}
                                >
                                    {bookingId ? 'Add to Stay' : 'Book Now'}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ServiceRecommendations;
