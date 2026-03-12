import React, { useState } from 'react';
import './ShiftSwapModal.css';

const ShiftSwapModal = ({ isOpen, onClose, onConfirm, shiftDetails }) => {
    const [reason, setReason] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm(reason);
        setReason('');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content luxury-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Request Shift Swap</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="shift-info-box">
                            <label>Shift to Swap:</label>
                            <strong>{shiftDetails}</strong>
                        </div>
                        <div className="form-group mt-4">
                            <label className="form-label">Why do you want to swap this shift?</label>
                            <textarea
                                className="luxury-input"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="e.g., Personal appointment, Family event..."
                                required
                                rows="4"
                                style={{ width: '100%', resize: 'none' }}
                            ></textarea>
                        </div>
                    </div>
                    <div className="modal-actions mt-6">
                        <button type="button" className="luxury-button-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="luxury-button">Send Request</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ShiftSwapModal;
