import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import '../Dashboard/Dashboard.css';

const WalkInManagement = () => {
    const { success, error: toastError } = useToast();
    const navigate = useNavigate();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [formData, setFormData] = useState({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        room_id: '',
        check_in_date: new Date().toISOString().split('T')[0],
        check_out_date: '',
        num_guests: 1,
        payment_method: 'cash'
    });

    useEffect(() => {
        fetchAvailableRooms();
    }, []);

    const fetchAvailableRooms = async () => {
        try {
            const response = await staffAPI.getAllRooms();
            const availableRooms = (response.data.rooms || []).filter(r => r.is_available);
            setRooms(availableRooms);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching rooms:', error);
            toastError('Failed to load available rooms');
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.customer_name || !formData.customer_email || !formData.room_id || !formData.check_out_date) {
            toastError('Please fill in all required fields');
            return;
        }

        setCreating(true);
        try {
            await staffAPI.createWalkInBooking(formData);
            success('Walk-in booking created successfully!');

            // Reset form
            setFormData({
                customer_name: '',
                customer_email: '',
                customer_phone: '',
                room_id: '',
                check_in_date: new Date().toISOString().split('T')[0],
                check_out_date: '',
                num_guests: 1,
                payment_method: 'cash'
            });

            fetchAvailableRooms();
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to create walk-in booking');
        } finally {
            setCreating(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const selectedRoom = rooms.find(r => r.id === parseInt(formData.room_id));
    const calculateTotal = () => {
        if (!selectedRoom || !formData.check_in_date || !formData.check_out_date) return 0;
        const checkIn = new Date(formData.check_in_date);
        const checkOut = new Date(formData.check_out_date);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        return nights > 0 ? (selectedRoom.price * nights).toFixed(2) : 0;
    };

    if (loading) return <div className="loading">Loading walk-in form...</div>;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Walk-in Management</h2>
                        <p className="module-subtitle">Quick booking for guests without reservations</p>
                    </div>
                    <div className="badge luxury-badge-info">{rooms.length} Rooms Available</div>
                </div>

                <form onSubmit={handleSubmit} style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        {/* Guest Information */}
                        <div className="dashboard-card">
                            <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--gold-primary)' }}>Guest Information</h3>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    name="customer_name"
                                    value={formData.customer_name}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    name="customer_email"
                                    value={formData.customer_email}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    name="customer_phone"
                                    value={formData.customer_phone}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Number of Guests
                                </label>
                                <input
                                    type="number"
                                    name="num_guests"
                                    value={formData.num_guests}
                                    onChange={handleChange}
                                    min="1"
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>
                        </div>

                        {/* Booking Details */}
                        <div className="dashboard-card">
                            <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--gold-primary)' }}>Booking Details</h3>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Select Room *
                                </label>
                                <select
                                    name="room_id"
                                    value={formData.room_id}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                >
                                    <option value="">Choose a room...</option>
                                    {rooms.map(room => (
                                        <option key={room.id} value={room.id}>
                                            Room {room.room_number} - {room.room_type} (${room.price}/night)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Check-in Date *
                                </label>
                                <input
                                    type="date"
                                    name="check_in_date"
                                    value={formData.check_in_date}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Check-out Date *
                                </label>
                                <input
                                    type="date"
                                    name="check_out_date"
                                    value={formData.check_out_date}
                                    onChange={handleChange}
                                    required
                                    min={formData.check_in_date}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                    Payment Method
                                </label>
                                <select
                                    name="payment_method"
                                    value={formData.payment_method}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="upi">UPI</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Summary & Submit */}
                    <div className="dashboard-card" style={{ padding: '24px', background: 'rgba(201, 164, 92, 0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>Total Amount</div>
                                <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--gold-primary)' }}>
                                    ${calculateTotal()}
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="luxury-button"
                                disabled={creating}
                                style={{
                                    padding: '12px 32px',
                                    opacity: creating ? 0.5 : 1,
                                    cursor: creating ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {creating ? 'Creating...' : 'Create Walk-in Booking'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WalkInManagement;
