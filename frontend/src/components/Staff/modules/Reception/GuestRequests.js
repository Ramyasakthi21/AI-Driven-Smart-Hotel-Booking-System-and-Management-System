import React, { useState } from 'react';
import '../Dashboard/Dashboard.css';

const GuestRequests = () => {
    // Mock Data for "some data into every module"
    const [requests, setRequests] = useState([
        { id: 'REQ-001', guest: 'John Doe', room: '304', type: 'Towel', status: 'completed', time: '10 min ago' },
        { id: 'REQ-002', guest: 'Alice Smith', room: '102', type: 'Room Service', status: 'completed', time: '25 min ago' },
        { id: 'REQ-003', guest: 'Robert Brown', room: '501', type: 'Wake-up Call', status: 'completed', time: '1 hour ago' },
        { id: 'REQ-004', guest: 'Emily Chen', room: '205', type: 'Baggage', status: 'pending', time: '5 min ago' },
        { id: 'REQ-005', guest: 'Michael Wilson', room: '404', type: 'Maintenance', status: 'in-progress', time: '40 min ago' }
    ]);

    const handleStatusUpdate = (id, newStatus) => {
        setRequests(requests.map(req =>
            req.id === id ? { ...req, status: newStatus } : req
        ));
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <h2>Guest Requests</h2>
                    <div className="badge luxury-badge-warning">{requests.filter(r => r.status === 'pending').length} Pending</div>
                </div>

                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Guest / Room</th>
                                <th>Request Type</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req.id}>
                                    <td className="font-mono">{req.id}</td>
                                    <td>
                                        <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{req.guest}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Room {req.room}</div>
                                    </td>
                                    <td style={{ fontWeight: '500' }}>{req.type}</td>
                                    <td style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>{req.time}</td>
                                    <td>
                                        <span className={`badge ${req.status === 'completed' ? 'luxury-badge-success' :
                                            req.status === 'in-progress' ? 'luxury-badge-info' : 'luxury-badge-warning'
                                            }`}>
                                            {req.status.toUpperCase().replace('-', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        {req.status !== 'completed' && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                {req.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(req.id, 'in-progress')}
                                                        className="luxury-button"
                                                        style={{ padding: '6px 12px', fontSize: '12px' }}
                                                    >
                                                        Accept
                                                    </button>
                                                )}
                                                {req.status === 'in-progress' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(req.id, 'completed')}
                                                        className="luxury-button"
                                                        style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--status-success)', borderColor: 'var(--status-success)' }}
                                                    >
                                                        Complete
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default GuestRequests;
