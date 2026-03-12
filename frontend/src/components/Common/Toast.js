import React, { useEffect, useState } from 'react';
import './Toast.css';

const Toast = ({ id, message, type = 'info', duration = 3000, onClose }) => {
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsExiting(true);
        }, duration);

        return () => clearTimeout(timer);
    }, [duration]);

    useEffect(() => {
        if (isExiting) {
            const timer = setTimeout(() => {
                onClose(id);
            }, 300); // Wait for fadeOut animation
            return () => clearTimeout(timer);
        }
    }, [isExiting, onClose, id]);

    const getIcon = () => {
        switch (type) {
            case 'success': return '✓';
            case 'error': return '✕';
            case 'warning': return '⚠';
            default: return 'ℹ';
        }
    };

    return (
        <div className={`toast ${type} ${isExiting ? 'exiting' : ''}`}>
            <div className="toast-content">
                <span className="toast-icon">{getIcon()}</span>
                <p className="toast-message">{message}</p>
            </div>
            <button className="toast-close" onClick={() => setIsExiting(true)}>
                &times;
            </button>
        </div>
    );
};

export default Toast;
