import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const GuestDeliveries = () => {
    const { success, error: toastError } = useToast();
    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        guest_name: '',
        room_number: '',
        delivery_type: 'package',
        description: '',
        sender: '',
        status: 'pending'
    });

    // Mock data for demonstration
    const mockDeliveries = [
        {
            id: 1,
            guest_name: 'Sarah Johnson',
            room_number: '102',
            delivery_type: 'package',
            description: 'Amazon package - Large box',
            sender: 'Amazon',
            status: 'pending',
            received_at: '2026-02-04 09:30 AM',
            delivered_at: null
        },
        {
            id: 2,
            guest_name: 'Michael Chen',
            room_number: '201',
            delivery_type: 'mail',
            description: 'Letter from Bank',
            sender: 'Chase Bank',
            status: 'delivered',
            received_at: '2026-02-04 08:15 AM',
            delivered_at: '2026-02-04 10:00 AM'
        },
        {
            id: 3,
            guest_name: 'Emily Rodriguez',
            room_number: '301',
            delivery_type: 'food',
            description: 'Food delivery from Uber Eats',
            sender: 'Uber Eats',
            status: 'pending',
            received_at: '2026-02-04 10:45 AM',
            delivered_at: null
        }
    ];

    useEffect(() => {
        // Use mock data for now
        setDeliveries(mockDeliveries);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        const newDelivery = {
            id: deliveries.length + 1,
            ...formData,
            received_at: new Date().toLocaleString(),
            delivered_at: null
        };

        setDeliveries([newDelivery, ...deliveries]);
        success('Delivery logged successfully!');
        setShowModal(false);
        setFormData({
            guest_name: '',
            room_number: '',
            delivery_type: 'package',
            description: '',
            sender: '',
            status: 'pending'
        });
    };

    const handleMarkDelivered = (id) => {
        setDeliveries(deliveries.map(d =>
            d.id === id
                ? { ...d, status: 'delivered', delivered_at: new Date().toLocaleString() }
                : d
        ));
        success('Delivery marked as delivered!');
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'luxury-badge-warning',
            delivered: 'luxury-badge-success',
            cancelled: 'luxury-badge-error'
        };
        return badges[status] || 'luxury-badge-info';
    };

    const getTypeIcon = (type) => {
        const icons = {
            package: '📦',
            mail: '✉️',
            food: '🍔',
            other: '📋'
        };
        return icons[type] || '📋';
    };

    const pendingCount = deliveries.filter(d => d.status === 'pending').length;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Guest Deliveries</h2>
                        <p className="module-subtitle">Track and manage guest packages and deliveries</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div className="badge luxury-badge-warning">{pendingCount} Pending</div>
                        <button
                            className="luxury-button"
                            onClick={() => setShowModal(true)}
                            style={{ padding: '10px 20px', width: 'fit-content' }}
                        >
                            + Log Delivery
                        </button>
                    </div>
                </div>

                {/* Deliveries Table */}
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Guest Name</th>
                                <th>Room</th>
                                <th>Description</th>
                                <th>Sender</th>
                                <th>Received At</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deliveries.map(delivery => (
                                <tr key={delivery.id}>
                                    <td style={{ fontSize: '24px', textAlign: 'center' }}>
                                        {getTypeIcon(delivery.delivery_type)}
                                    </td>
                                    <td className="font-semibold">{delivery.guest_name}</td>
                                    <td className="font-mono">{delivery.room_number}</td>
                                    <td>{delivery.description}</td>
                                    <td>{delivery.sender}</td>
                                    <td style={{ fontSize: '12px', color: '#666' }}>{delivery.received_at}</td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(delivery.status)}`}>
                                            {delivery.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        {delivery.status === 'pending' && (
                                            <button
                                                className="luxury-button"
                                                onClick={() => handleMarkDelivered(delivery.id)}
                                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                            >
                                                Mark Delivered
                                            </button>
                                        )}
                                        {delivery.status === 'delivered' && (
                                            <span style={{ fontSize: '12px', color: '#666' }}>
                                                {delivery.delivered_at}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {deliveries.length === 0 && (
                    <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                        <p>No deliveries logged yet.</p>
                    </div>
                )}
            </div>

            {/* Add Delivery Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content luxury-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3>Log New Delivery</h3>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Guest Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.guest_name}
                                        onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Room Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.room_number}
                                        onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Delivery Type *
                                    </label>
                                    <select
                                        value={formData.delivery_type}
                                        onChange={(e) => setFormData({ ...formData, delivery_type: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    >
                                        <option value="package">Package</option>
                                        <option value="mail">Mail</option>
                                        <option value="food">Food Delivery</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Description *
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                        rows="3"
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Sender
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.sender}
                                        onChange={(e) => setFormData({ ...formData, sender: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="luxury-button-secondary"
                                    style={{ padding: '10px 20px' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="luxury-button"
                                    style={{ padding: '10px 20px' }}
                                >
                                    Log Delivery
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GuestDeliveries;
