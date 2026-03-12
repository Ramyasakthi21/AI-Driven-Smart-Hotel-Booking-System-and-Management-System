import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './Inventory.css';

const Inventory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { success, error } = useToast();

    const [refreshing, setRefreshing] = useState(false);
    const [restockModal, setRestockModal] = useState({ isOpen: false, id: null, name: '', amount: '10' });

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async (manual = false) => {
        if (manual) setRefreshing(true);
        try {
            const response = await staffAPI.getInventory();
            setItems(response.data.inventory);
            if (manual) success('Inventory levels refreshed');
            setLoading(false);
            setRefreshing(false);
        } catch (err) {
            console.error('Failed to fetch inventory', err);
            error('Failed to load inventory data');
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRestockClick = (id, name) => {
        setRestockModal({ isOpen: true, id, name, amount: '10' });
    };

    const confirmRestock = async () => {
        try {
            await staffAPI.updateInventoryItem(restockModal.id, { restock: parseInt(restockModal.amount) });
            success(`SUCCESS: ${restockModal.name} restocked by ${restockModal.amount} units.`);
            setRestockModal({ ...restockModal, isOpen: false });
            fetchInventory();
        } catch (err) {
            error('Failed to restock items');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Never';
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    if (loading) {
        return <div className="loading">Updating Inventory...</div>;
    }

    return (
        <div className="inventory-container">
            <div className="inventory-controls">
                <h2 style={{ color: '#3a2a1a', margin: 0 }}>Stock Overview</h2>
                <button
                    className="restock-btn"
                    style={{ width: 'auto', padding: '10px 24px', opacity: refreshing ? 0.7 : 1 }}
                    onClick={() => fetchInventory(true)}
                    disabled={refreshing}
                >
                    {refreshing ? 'Refreshing...' : 'Refresh Stock'}
                </button>
            </div>

            <div className="inventory-grid">
                {items.map(item => (
                    <div key={item.id} className={`inventory-card ${item.is_low_stock ? 'low-stock' : ''}`}>
                        <div className="card-accent"></div>

                        <div className="item-header">
                            <div className="item-info">
                                <span className="item-category">{item.category}</span>
                                <h3>{item.name}</h3>
                            </div>
                            <div className={`stock-status ${item.is_low_stock ? 'status-low' : 'status-ok'}`}>
                                <div className="status-indicator"></div>
                                {item.is_low_stock ? 'LOW STOCK' : 'IN STOCK'}
                            </div>
                        </div>

                        <div className="stock-display">
                            <span className="stock-value">{item.quantity}</span>
                            <span className="stock-unit">{item.unit}</span>
                        </div>

                        <div className="stock-details">
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#7a5c3a' }}>
                                <span>Min. Threshold:</span>
                                <strong>{item.min_stock_level} {item.unit}</strong>
                            </div>
                            <div className="last-restocked">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                                </svg>
                                Last checked: {formatDate(item.last_restocked)}
                            </div>
                        </div>

                        <button
                            className="restock-btn"
                            onClick={() => handleRestockClick(item.id, item.name)}
                        >
                            Order Supplies
                        </button>
                    </div>
                ))}
            </div>

            {/* Custom Restock Modal */}
            {restockModal.isOpen && (
                <div className="modal-overlay">
                    <div className="custom-modal">
                        <h3>Restock Item</h3>
                        <p>Enter quantity to add for <strong>{restockModal.name}</strong></p>
                        <input
                            type="number"
                            className="modal-input"
                            value={restockModal.amount}
                            onChange={(e) => setRestockModal({ ...restockModal, amount: e.target.value })}
                            autoFocus
                        />
                        <div className="modal-actions">
                            <button className="modal-btn-cancel" onClick={() => setRestockModal({ ...restockModal, isOpen: false })}>Cancel</button>
                            <button className="modal-btn-confirm" onClick={confirmRestock}>Confirm Restock</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
