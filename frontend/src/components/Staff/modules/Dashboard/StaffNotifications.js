import React, { useState } from 'react';
import './StaffNotifications.css';

const StaffNotifications = () => {
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            title: 'System Update',
            message: 'The staff portal has been updated to version 1.0 with new RBAC features.',
            time: '2 hours ago',
            type: 'info',
            unread: true
        },
        {
            id: 2,
            title: 'New Task Assigned',
            message: 'A new maintenance request has been assigned to your department.',
            time: '5 hours ago',
            type: 'warning',
            unread: true
        },
        {
            id: 3,
            title: 'Attendance Reminder',
            message: 'Please remember to clock out at the end of your shift.',
            time: 'Yesterday',
            type: 'success',
            unread: false
        }
    ]);

    const handleMarkAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
    };

    const handleMarkAsRead = (id) => {
        setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    return (
        <div className="notifications-container">
            <div className="notifications-header">
                <h3>Recent Notifications</h3>
                <button
                    className="luxury-button-secondary compact-btn"
                    onClick={handleMarkAllAsRead}
                >
                    <span className="btn-icon">✓</span> Mark all as read
                </button>
            </div>
            <div className="notifications-list">
                {notifications.map(notif => (
                    <div
                        key={notif.id}
                        className={`notification-item ${notif.unread ? 'unread' : ''}`}
                        onClick={() => handleMarkAsRead(notif.id)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className={`notif-icon ${notif.type}`}>
                            {notif.type === 'info' && 'ℹ️'}
                            {notif.type === 'warning' && '⚠️'}
                            {notif.type === 'success' && '✅'}
                        </div>
                        <div className="notif-content">
                            <div className="notif-top">
                                <h4>{notif.title}</h4>
                                <span className="notif-time">{notif.time}</span>
                            </div>
                            <p>{notif.message}</p>
                        </div>
                        {notif.unread && <div className="unread-dot"></div>}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StaffNotifications;
