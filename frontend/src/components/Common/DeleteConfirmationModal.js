import React from 'react';
import './DeleteConfirmationModal.css';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, itemName }) => {
    if (!isOpen) return null;

    return (
        <div className="delete-modal-overlay" onClick={onClose}>
            <div className="delete-modal-content" onClick={e => e.stopPropagation()}>
                <div className="delete-modal-header">
                    <h3>Confirm Delete</h3>
                    <button className="delete-close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="delete-modal-body">
                    <div className="warning-icon">⚠️</div>
                    <p>Are you sure you want to delete <strong>{itemName}</strong>?</p>
                    <p className="warning-text">This action cannot be undone.</p>
                </div>
                <div className="delete-modal-footer">
                    <button className="btn-cancel" onClick={onClose}>Cancel</button>
                    <button className="btn-confirm-delete" onClick={onConfirm}>Delete</button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;
