import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './MenuManagement.css';

const MenuManagement = () => {
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [priceModal, setPriceModal] = useState({ isOpen: false, id: null, name: '', price: '' });
    const { success, error } = useToast();

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {
            const response = await staffAPI.getMenuItems();
            setMenuItems(response.data.menu_items);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch menu', err);
            error('Failed to load menu items');
            setLoading(false);
        }
    };

    const toggleAvailability = async (id, currentStatus) => {
        const newStatus = !currentStatus;
        try {
            await staffAPI.updateMenuItem(id, { is_available: newStatus });
            setMenuItems(prev => prev.map(item =>
                item.id === id ? { ...item, is_available: newStatus } : item
            ));
            success(newStatus ? 'Item is now Available' : 'Item marked as Sold Out');
        } catch (err) {
            error('Failed to update availability');
        }
    };

    const handlePriceEdit = (id, currentPrice, name) => {
        setPriceModal({ isOpen: true, id, name, price: currentPrice.toString() });
    };

    const confirmPriceEdit = async () => {
        try {
            const price = parseFloat(priceModal.price);
            await staffAPI.updateMenuItem(priceModal.id, { price });
            setMenuItems(prev => prev.map(item =>
                item.id === priceModal.id ? { ...item, price } : item
            ));
            success(`Price for ${priceModal.name} updated to $${price.toFixed(2)}`);
            setPriceModal({ ...priceModal, isOpen: false });
        } catch (err) {
            error('Failed to update price');
        }
    };

    if (loading) {
        return <div className="loading">Refining Menu...</div>;
    }

    // Group items by category
    const categories = [...new Set(menuItems.map(item => item.category))];

    return (
        <div className="menu-management-container">
            <div className="menu-sections">
                {categories.map(category => (
                    <div key={category} className="menu-category-section">
                        <h2>{category}</h2>
                        <div className="menu-items-grid">
                            {menuItems
                                .filter(item => item.category === category)
                                .map(item => (
                                    <div key={item.id} className={`menu-item-card ${!item.is_available ? 'unavailable' : ''}`}>
                                        <div className="item-image-placeholder">
                                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                                            </svg>
                                        </div>
                                        <div className="item-details">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <h4>{item.name}</h4>
                                                <span className="item-price">${item.price.toFixed(2)}</span>
                                            </div>
                                            <p className="item-desc">{item.description}</p>
                                            <div className="item-actions">
                                                <div className="toggle-container">
                                                    <span>{item.is_available ? 'Available' : 'Sold Out'}</span>
                                                    <label className="switch">
                                                        <input
                                                            type="checkbox"
                                                            checked={item.is_available}
                                                            onChange={() => toggleAvailability(item.id, item.is_available)}
                                                        />
                                                        <span className="slider"></span>
                                                    </label>
                                                </div>
                                                <button
                                                    className="edit-price-btn"
                                                    onClick={() => handlePriceEdit(item.id, item.price, item.name)}
                                                >
                                                    Edit Pricing
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Custom Price Modal */}
            {priceModal.isOpen && (
                <div className="modal-overlay">
                    <div className="custom-modal">
                        <h3>Update Price</h3>
                        <p>Enter new price for <strong>{priceModal.name}</strong></p>
                        <div className="price-input-wrapper">
                            <span className="currency-prefix">$</span>
                            <input
                                type="number"
                                className="modal-input price-input"
                                value={priceModal.price}
                                onChange={(e) => setPriceModal({ ...priceModal, price: e.target.value })}
                                autoFocus
                            />
                        </div>
                        <div className="modal-actions">
                            <button className="modal-btn-cancel" onClick={() => setPriceModal({ ...priceModal, isOpen: false })}>Cancel</button>
                            <button className="modal-btn-confirm" onClick={confirmPriceEdit}>Update Price</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuManagement;
