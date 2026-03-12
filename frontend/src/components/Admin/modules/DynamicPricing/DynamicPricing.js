import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    LineChart, Line
} from 'recharts';
import './DynamicPricing.css';

const DynamicPricing = () => {
    const [stats, setStats] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [calculating, setCalculating] = useState(false);
    const { success, error } = useToast();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, historyRes] = await Promise.all([
                adminAPI.getPricingStats(),
                adminAPI.getPricingHistory()
            ]);
            setStats(statsRes.data.stats);
            setHistory(historyRes.data.history);
        } catch (err) {
            console.error("Error fetching pricing data:", err);
            error("Failed to load pricing data");
        } finally {
            setLoading(false);
        }
    };

    const handleRecalculate = async () => {
        try {
            setCalculating(true);
            const response = await adminAPI.calculateDynamicPricing();
            success(response.data.message);
            fetchData(); // Refresh data
        } catch (err) {
            console.error("Error recalculating prices:", err);
            error("Failed to update prices");
        } finally {
            setCalculating(false);
        }
    };

    if (loading) return <div className="loading-container">Loading AI Pricing Engine...</div>;

    return (
        <div className="dynamic-pricing-container">
            <div className="pricing-header" style={{ justifyContent: 'flex-end' }}>
                <button
                    className={`recalculate-btn ${calculating ? 'disabled' : ''}`}
                    onClick={handleRecalculate}
                    disabled={calculating}
                >
                    {calculating ? (
                        <>
                            <span className="spinner"></span> Optimizing...
                        </>
                    ) : (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                            </svg>
                            Run AI Optimization
                        </>
                    )}
                </button>
            </div>

            <div className="pricing-stats-grid">
                <div className="stats-card market-card">
                    <div className="card-header">
                        <div className="icon-wrapper status-icon">
                            <span className="pulse-ring"></span>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                            </svg>
                        </div>
                        <h3>System Status</h3>
                    </div>
                    <div className="card-content">
                        <div className="status-indicator active">
                            <span className="dot"></span>
                            Active
                        </div>
                        <p className="card-description">
                            AI engine is monitoring bookings and adjusting rates in real-time.
                        </p>
                    </div>
                </div>

                <div className="stats-card algo-card">
                    <div className="card-header">
                        <div className="icon-wrapper algo-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
                                <path d="M12 12v6"></path>
                                <path d="M12 6h.01"></path>
                                <path d="M7.5 7.5l9 9"></path>
                            </svg>
                        </div>
                        <h3>Model Architecture</h3>
                    </div>
                    <div className="card-content">
                        <div className="algo-badge">Random Forest Regression</div>
                        <p className="card-description">
                            Advanced ML model trained on historical booking data to predict optimal price points.
                        </p>
                    </div>
                </div>

                <div className="stats-card factors-card">
                    <div className="card-header">
                        <div className="icon-wrapper factors-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 20V10"></path>
                                <path d="M18 20V4"></path>
                                <path d="M6 20v-4"></path>
                            </svg>
                        </div>
                        <h3>Key Pricing Factors</h3>
                    </div>
                    <div className="card-content">
                        <div className="tags">
                            <span className="factor-tag">
                                <span className="factor-icon">👥</span> Occupancy
                            </span>
                            <span className="factor-tag">
                                <span className="factor-icon">📅</span> Seasonality
                            </span>
                            <span className="factor-tag">
                                <span className="factor-icon">🏖️</span> Weekends
                            </span>
                            <span className="factor-tag">
                                <span className="factor-icon">📈</span> Demand
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pricing-content-grid">
                <div className="chart-section luxury-card">
                    <h3>Price Analysis: Base vs. Dynamic</h3>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer>
                            <BarChart data={stats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="room_type" />
                                <YAxis prefix="₹" />
                                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                                <Legend />
                                <Bar dataKey="base_avg" name="Base Price" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="current_avg" name="AI Dynamic Price" fill="#1a2a6c" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="history-section luxury-card">
                    <h3>Recent AI Adjustments</h3>
                    <div className="table-container">
                        <table className="pricing-history-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Room</th>
                                    <th>Change</th>
                                    <th>Reason</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.length > 0 ? (
                                    history.map((item, index) => (
                                        <tr key={index}>
                                            <td className="timestamp">
                                                {new Date(item.timestamp).toLocaleString()}
                                            </td>
                                            <td>
                                                <div className="room-info">
                                                    <strong>{item.room_number}</strong>
                                                    <span>{item.room_type}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="price-change">
                                                    <span className="old-price">₹{(item.old_price || 0).toLocaleString()}</span>
                                                    <span className="arrow">→</span>
                                                    <span className={`new-price ${item.new_price > item.old_price ? 'up' : 'down'}`}>
                                                        ₹{(item.new_price || 0).toLocaleString()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="reason-cell">
                                                <span className="reason-tag">{item.reason}</span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                                            No recent price changes recorded.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DynamicPricing;
