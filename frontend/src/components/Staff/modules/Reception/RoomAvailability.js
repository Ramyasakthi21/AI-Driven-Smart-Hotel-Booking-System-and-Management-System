import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import '../Dashboard/Dashboard.css';

const RoomAvailability = () => {
    // We will combine API data with some mock "current status" data for a fuller feel
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch real rooms but fallback to mock if empty/error for "some data" request
        const loadRooms = async () => {
            try {
                const response = await staffAPI.getAllRooms();
                if (response.data.rooms && response.data.rooms.length > 0) {
                    setRooms(response.data.rooms);
                } else {
                    loadMockData();
                }
            } catch (e) {
                console.log("API failed, using mock data", e);
                loadMockData();
            } finally {
                setLoading(false);
            }
        };

        const loadMockData = () => {
            setRooms([
                { id: 101, room_number: '101', room_type: 'Standard', price: 100, is_available: true, floor: '1' },
                { id: 102, room_number: '102', room_type: 'Standard', price: 100, is_available: false, floor: '1' }, // Occupied
                { id: 201, room_number: '201', room_type: 'Deluxe', price: 200, is_available: true, floor: '2' },
                { id: 202, room_number: '202', room_type: 'Deluxe', price: 200, is_available: true, floor: '2' },
                { id: 301, room_number: '301', room_type: 'Suite', price: 400, is_available: false, floor: '3' }, // Occupied
                { id: 302, room_number: '302', room_type: 'Suite', price: 400, is_available: true, floor: '3' },
            ]);
        };

        loadRooms();
    }, []);

    const toggleAvailability = async (room) => {
        // Optimistic update
        const newStatus = !room.is_available;
        setRooms(rooms.map(r => r.id === room.id ? { ...r, is_available: newStatus } : r));

        try {
            await staffAPI.updateRoomAvailability(room.id, { is_available: newStatus });
        } catch (error) {
            console.error('Failed to update room', error);
            // Revert on failure
            setRooms(rooms.map(r => r.id === room.id ? { ...r, is_available: !newStatus } : r));
        }
    };

    if (loading) return <div className="loading">Loading rooms...</div>;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <h2>Room Availability</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <span className="badge luxury-badge-success">{rooms.filter(r => r.is_available).length} Available</span>
                        <span className="badge luxury-badge-error">{rooms.filter(r => !r.is_available).length} Occupied</span>
                    </div>
                </div>

                <div className="room-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                    {rooms.map(room => (
                        <div key={room.id} className="room-card" style={{
                            border: `1px solid ${room.is_available ? 'var(--status-success)' : 'var(--border-light)'}`,
                            borderRadius: '12px',
                            padding: '16px',
                            background: room.is_available ? 'rgba(16, 185, 129, 0.05)' : 'white',
                            opacity: room.is_available ? 1 : 0.8
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <h3 style={{ margin: 0, fontSize: '18px' }}>{room.room_number}</h3>
                                <div className={`status-dot ${room.is_available ? 'available' : 'occupied'}`} style={{
                                    width: '10px', height: '10px', borderRadius: '50%',
                                    background: room.is_available ? 'var(--status-success)' : 'var(--text-tertiary)'
                                }}></div>
                            </div>
                            <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: 'var(--text-secondary)' }}>{room.room_type}</p>

                            <button
                                onClick={() => toggleAvailability(room)}
                                className={room.is_available ? 'luxury-button-secondary' : 'luxury-button'}
                                style={{ width: '100%', fontSize: '12px', padding: '6px' }}
                            >
                                {room.is_available ? 'Mark Occupied' : 'Mark Available'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RoomAvailability;
