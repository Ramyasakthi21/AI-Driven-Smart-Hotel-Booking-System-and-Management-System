import React, { useState } from 'react';
import '../Dashboard/Dashboard.css';

const CleaningStatus = () => {
    // Mock Data - In real app, fetch from API
    const [rooms, setRooms] = useState([
        { id: 101, type: 'Deluxe', status: 'dirty', priority: 'high', nextGuest: '2:00 PM' },
        { id: 102, type: 'Suite', status: 'cleaning', priority: 'medium', nextGuest: 'Tomorrow' },
        { id: 103, type: 'Standard', status: 'clean', priority: 'low', nextGuest: 'Vacant' },
        { id: 104, type: 'Deluxe', status: 'dirty', priority: 'high', nextGuest: '1:00 PM' },
        { id: 105, type: 'Standard', status: 'inspection', priority: 'medium', nextGuest: '4:00 PM' },
        { id: 106, type: 'Presidential', status: 'clean', priority: 'low', nextGuest: 'Vacant' },
    ]);

    const handleStatusChange = (id, newStatus) => {
        setRooms(rooms.map(room =>
            room.id === id ? { ...room, status: newStatus } : room
        ));
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'clean': return 'var(--status-success)';
            case 'cleaning': return 'var(--gold-primary)';
            case 'dirty': return 'var(--status-error)';
            case 'inspection': return 'var(--text-secondary)'; // Blue-ish
            default: return 'var(--text-tertiary)';
        }
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <h2>Room Cleaning Status</h2>
                    <div className="status-summary" style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                        <span className="badge luxury-badge-error">4 Dirty</span>
                        <span className="badge luxury-badge-warning">2 In Progress</span>
                        <span className="badge luxury-badge-success">10 Clean</span>
                    </div>
                </div>

                <div className="room-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {rooms.map(room => (
                        <div key={room.id} className="room-card" style={{
                            border: '1px solid var(--border-light)',
                            borderRadius: '12px',
                            padding: '16px',
                            backgroundColor: 'white',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            {room.priority === 'high' && (
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    right: 0,
                                    background: 'var(--status-error)',
                                    color: 'white',
                                    fontSize: '10px',
                                    padding: '2px 8px',
                                    borderBottomLeftRadius: '8px'
                                }}>PRIORITY</div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h3 style={{ fontSize: '20px', margin: 0 }}>Room {room.id}</h3>
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{room.type}</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                                <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    backgroundColor: getStatusColor(room.status)
                                }}></div>
                                <span style={{ textTransform: 'uppercase', fontSize: '12px', fontWeight: 'bold', color: getStatusColor(room.status) }}>
                                    {room.status}
                                </span>
                            </div>

                            <div style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
                                Next Guest: <strong>{room.nextGuest}</strong>
                            </div>

                            <div className="actions" style={{ display: 'flex', gap: '8px' }}>
                                {room.status === 'dirty' && (
                                    <button
                                        onClick={() => handleStatusChange(room.id, 'cleaning')}
                                        className="luxury-button"
                                        style={{ width: '100%', fontSize: '13px' }}
                                    >
                                        Start Cleaning
                                    </button>
                                )}
                                {room.status === 'cleaning' && (
                                    <button
                                        onClick={() => handleStatusChange(room.id, 'clean')}
                                        className="luxury-button"
                                        style={{ width: '100%', fontSize: '13px', background: 'var(--status-success)', borderColor: 'var(--status-success)' }}
                                    >
                                        Mark Clean
                                    </button>
                                )}
                                {room.status === 'clean' && (
                                    <button disabled className="luxury-button-secondary" style={{ width: '100%', fontSize: '13px', opacity: 0.7 }}>
                                        Ready
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CleaningStatus;
