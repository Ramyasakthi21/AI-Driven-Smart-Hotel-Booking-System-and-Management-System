import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './KitchenOrders.css';

const KitchenOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { success, error } = useToast();

    useEffect(() => {
        fetchOrders();
        // Set up polling for real-time updates every 30 seconds
        const interval = setInterval(fetchOrders, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await staffAPI.getKitchenOrders();
            setOrders(response.data.orders);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch kitchen orders', err);
            error('Failed to load kitchen orders');
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        console.log(`[DEBUG] updateOrderStatus called with orderId: ${orderId}, newStatus: ${newStatus}`);
        try {
            const response = await staffAPI.updateKitchenOrderStatus(orderId, newStatus);
            console.log('[DEBUG] Server response:', response.data);
            success(`Order #${orderId} marked as ${newStatus}`);
            fetchOrders(); // Refresh list
        } catch (err) {
            console.error('[ERROR] Failed to update order status:', err.response || err);
            error(`Failed to update order status: ${err.message}`);
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="kitchen-orders-container">
                <div className="loading-spinner">Refreshing Kitchen...</div>
            </div>
        );
    }

    return (
        <div className="kitchen-orders-container">
            <div className="orders-grid">
                {orders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M6 13h12l1 7H5l1-7Z"></path>
                                <path d="M8 13V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v7"></path>
                            </svg>
                        </div>
                        <h3>No active kitchen orders</h3>
                        <p>Orders will appear here once guests place them.</p>
                    </div>
                ) : (
                    orders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-header">
                                <span className="order-id">#{order.order_number}</span>
                                <span className="room-badge">Room {order.room_number}</span>
                            </div>

                            <div className="order-body">
                                <ul className="order-items-list">
                                    {order.items.map((item, idx) => (
                                        <li key={idx} className="order-item">
                                            <div className="item-name">
                                                <span className="item-qty">{item.quantity}</span>
                                                {item.menu_item_name}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                {order.notes && (
                                    <div className="item-notes">
                                        <strong>Note:</strong> {order.notes}
                                    </div>
                                )}
                            </div>

                            <div className="order-footer">
                                <div className="status-row">
                                    <span className="order-time">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10"></circle>
                                            <polyline points="12 6 12 12 16 14"></polyline>
                                        </svg>
                                        {formatTime(order.created_at)}
                                    </span>
                                    <span className={`status-tag tag-${order.status}`}>
                                        {order.status}
                                    </span>
                                </div>

                                <div className="action-buttons">
                                    {order.status === 'pending' && (
                                        <button
                                            className="status-btn btn-prepare"
                                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                                        >
                                            Start Preparing
                                        </button>
                                    )}
                                    {order.status === 'preparing' && (
                                        <button
                                            className="status-btn btn-ready"
                                            onClick={() => updateOrderStatus(order.id, 'ready')}
                                        >
                                            Mark as Ready
                                        </button>
                                    )}
                                    {order.status === 'ready' && (
                                        <button
                                            className="status-btn btn-complete"
                                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                                        >
                                            Deliver Order
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default KitchenOrders;
