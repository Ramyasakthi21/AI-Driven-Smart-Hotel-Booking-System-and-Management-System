import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import { useLocation, useNavigate } from 'react-router-dom';
import '../Dashboard/Dashboard.css';

const RoomAssignment = () => {
    const { success, error: toastError } = useToast();
    const location = useLocation();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(location.state?.booking || null);
    const [selectedRoomId, setSelectedRoomId] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const [assigning, setAssigning] = useState(false);

    const fetchData = async () => {
        try {
            const [bookingRes, roomRes] = await Promise.all([
                staffAPI.getBookings({ status: 'confirmed' }),
                staffAPI.getAllRooms()
            ]);

            // Show all confirmed bookings that aren't checked in yet
            setBookings(bookingRes.data.bookings || []);
            setRooms(roomRes.data.rooms || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching assignment data:', error);
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedBooking || !selectedRoomId) {
            toastError('Please select both a booking and a room');
            return;
        }

        setAssigning(true);
        try {
            await staffAPI.assignRoom(selectedBooking.id, selectedRoomId);
            success(`Room assigned to ${selectedBooking.customer_name} successfully!`);

            if (location.state?.booking) {
                navigate('/staff/guest-queue');
            } else {
                await fetchData();
                setSelectedRoomId('');
            }
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to assign room');
        } finally {
            setAssigning(false);
        }
    };

    if (loading) return <div className="loading">Loading assignment data...</div>;

    const availableRooms = rooms.filter(r => r.is_available || r.id === selectedBooking?.room_id);

    return (
        <div className="room-assignment-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
            <div className="module-header luxury-card" style={{ padding: '20px', background: 'white', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                <div>
                    <h2 className="module-title">Room Assignment</h2>
                    <p className="module-subtitle">Select a guest and allocate a physical room</p>
                </div>
            </div>

            <div className="assignment-content" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '24px', flex: 1, minHeight: '500px' }}>
                {/* Bookings Selection */}
                <div className="bookings-panel luxury-card" style={{ background: 'white', borderRadius: '12px', border: '1px solid var(--border-light)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '15px', borderBottom: '1px solid #eee', background: '#fafafa' }}>
                        <h3 style={{ fontSize: '16px', margin: 0 }}>Confirmed Guests</h3>
                    </div>
                    <div className="bookings-scroll" style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
                        {bookings.map(booking => (
                            <div
                                key={booking.id}
                                className={`booking-list-item ${selectedBooking?.id === booking.id ? 'active' : ''}`}
                                onClick={() => setSelectedBooking(booking)}
                                style={{
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid',
                                    borderColor: selectedBooking?.id === booking.id ? 'var(--gold-primary)' : '#eee',
                                    background: selectedBooking?.id === booking.id ? 'rgba(201, 164, 92, 0.05)' : 'white',
                                    marginBottom: '10px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <div style={{ fontWeight: '600', fontSize: '14px' }}>{booking.customer_name}</div>
                                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                    Booking ID: {booking.booking_id}
                                </div>
                                {booking.room_number && (
                                    <div style={{ fontSize: '11px', color: 'var(--gold-primary)', marginTop: '4px', fontWeight: '500' }}>
                                        Current: Room {booking.room_number}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Rooms Selection */}
                <div className="rooms-panel luxury-card" style={{ background: 'white', borderRadius: '12px', border: '1px solid var(--border-light)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '15px', borderBottom: '1px solid #eee', background: '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '16px', margin: 0 }}>Select Room</h3>
                    </div>
                    <div className="rooms-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
                            {availableRooms.map(room => (
                                <div
                                    key={room.id}
                                    className={`room-selector-item ${selectedRoomId === room.id ? 'active' : ''}`}
                                    onClick={() => setSelectedRoomId(room.id)}
                                    style={{
                                        padding: '15px',
                                        textAlign: 'center',
                                        borderRadius: '10px',
                                        border: '1px solid',
                                        borderColor: selectedRoomId === room.id ? 'var(--gold-primary)' : '#eee',
                                        background: selectedRoomId === room.id ? 'var(--gold-primary)' : 'white',
                                        color: selectedRoomId === room.id ? 'white' : 'inherit',
                                        cursor: 'pointer',
                                        boxShadow: selectedRoomId === room.id ? '0 4px 12px rgba(201, 164, 92, 0.3)' : 'none',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ fontSize: '11px', fontWeight: '500', opacity: 0.8 }}>{room.room_type}</div>
                                    <div style={{ fontSize: '20px', fontWeight: '800', marginTop: '2px' }}>{room.room_number}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="assignment-actions luxury-card" style={{
                padding: '20px',
                background: 'white',
                borderRadius: '12px',
                border: '1px solid var(--border-light)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
            }}>
                <div className="selection-summary">
                    {selectedBooking && selectedRoomId ? (
                        <p style={{ margin: 0, fontWeight: '500' }}>
                            Assigning <strong>Room {rooms.find(r => r.id === selectedRoomId)?.room_number}</strong> to <strong>{selectedBooking.customer_name}</strong>
                        </p>
                    ) : (
                        <p style={{ margin: 0, color: '#666' }}>Please select a guest and an available room</p>
                    )}
                </div>
                <button
                    className="luxury-button"
                    disabled={!selectedBooking || !selectedRoomId || assigning}
                    onClick={handleAssign}
                    style={{
                        padding: '12px 32px',
                        height: 'auto',
                        opacity: (!selectedBooking || !selectedRoomId || assigning) ? 0.5 : 1,
                        cursor: (!selectedBooking || !selectedRoomId || assigning) ? 'not-allowed' : 'pointer',
                        minWidth: '200px'
                    }}
                >
                    {assigning ? 'Assigning...' : 'Assign Selected Room'}
                </button>
            </div>
        </div>
    );
};


export default RoomAssignment;
