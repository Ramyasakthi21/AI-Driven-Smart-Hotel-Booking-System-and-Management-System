import React, { useState, useEffect } from 'react';
import api from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import DeleteConfirmationModal from '../../../Common/DeleteConfirmationModal';
import Pagination from '../../../Common/Pagination';
import './RoomManagement.css';

const RoomManagement = () => {
  const { success, error: toastError } = useToast();
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingDetails, setViewingDetails] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState(null);

  // Room types available
  const roomTypes = [
    'Single',
    'Double',
    'Deluxe',
    'Suite',
    'Family',
    'Presidential Suite',
    'Executive Suite',
    'Standard'
  ];

  // Room statuses
  const roomStatuses = ['Available', 'Booked', 'Maintenance'];

  // Fetch rooms data from API
  useEffect(() => {
    fetchRoomsData();
  }, []);

  // Apply filters whenever rooms list or filters change
  useEffect(() => {
    let result = rooms;

    // Apply type filter
    if (filterType) {
      result = result.filter(room => (room.room_type || room.type) === filterType);
    }

    // Apply status filter
    if (filterStatus) {
      result = result.filter(room => {
        const status = room.is_available !== undefined ? (room.is_available ? 'Available' : 'Maintenance') : room.status;
        return status === filterStatus;
      });
    }

    // Apply search term filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(room =>
        room.room_number?.toLowerCase().includes(term) ||
        (room.room_type || room.type)?.toLowerCase().includes(term) ||
        (room.floor || '')?.toString().toLowerCase().includes(term) ||
        room.description?.toLowerCase().includes(term)
      );
    }

    setFilteredRooms(result);
  }, [rooms, filterType, filterStatus, searchTerm]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterType, filterStatus, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredRooms.length / ITEMS_PER_PAGE);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentRooms = filteredRooms.slice(indexOfFirstItem, indexOfLastItem);

  const fetchRoomsData = async () => {
    try {
      console.log('=== FETCHING ROOMS ===');
      console.log('Token in localStorage:', localStorage.getItem('token'));
      setLoading(true);
      const response = await api.get('/admin/rooms');
      console.log('Response received:', response);
      console.log('Response data:', response.data);
      setRooms(response.data.rooms || []);
      setLoading(false);
      console.log('Rooms set successfully');
    } catch (err) {
      console.error('=== FETCH ROOMS ERROR ===');
      console.error('Error object:', err);
      console.error('Error response:', err.response);
      console.error('Error message:', err.message);
      console.error('Error status:', err.response?.status);
      console.error('Error data:', err.response?.data);
      toastError('Failed to fetch room data');
      setLoading(false);
    }
  };

  const handleOpenModal = (room = null) => {
    setCurrentRoom(room || {
      room_number: '',
      room_type: '',
      floor: '',
      capacity: 1,
      price: 0,
      amenities: '',
      description: '',
      image_url: '',
      is_available: true
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentRoom(null);
  };

  const handleSaveRoom = async () => {
    try {
      if (currentRoom.id) {
        // Update existing room
        await api.put(`/admin/rooms/${currentRoom.id}`, currentRoom);
        success('Room updated successfully!');
      } else {
        // Create new room
        await api.post('/admin/rooms', currentRoom);
        success('Room created successfully!');
      }

      // Refresh the rooms list
      fetchRoomsData();

      // Close modal after a delay
      setTimeout(() => {
        handleCloseModal();
      }, 500);
    } catch (err) {
      toastError('Failed to save room');
    }
  };

  const initiateDelete = (room) => {
    setRoomToDelete(room);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!roomToDelete) return;

    try {
      await api.delete(`/admin/rooms/${roomToDelete.id}`);
      success('Room deleted successfully!');
      fetchRoomsData(); // Refresh the list
      setShowDeleteModal(false);
      setRoomToDelete(null);
    } catch (err) {
      toastError('Failed to delete room. It may have active bookings.');
    }
  };

  const handleViewDetails = async (room) => {
    try {
      // Fetch detailed room information including booking history
      const response = await api.get(`/admin/rooms/${room.id}`);
      setViewingDetails(response.data);
    } catch (err) {
      toastError('Failed to fetch room details');
    }
  };

  const handleCloseDetails = () => {
    setViewingDetails(null);
  };

  if (loading) {
    return <div className="loading">Loading rooms...</div>;
  }

  return (
    <div className="room-management-container">
      <div className="room-header">
        <h1 className="room-title">Room Management</h1>
        <button className="add-room-btn" onClick={() => handleOpenModal()}>
          Add Room
        </button>
      </div>

      <div className="room-filters">
        <div className="filter-group">
          <label className="filter-label">Filter by Type:</label>
          <select
            className="filter-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">All Types</option>
            {roomTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Filter by Status:</label>
          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {roomStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Search:</label>
          <input
            type="text"
            className="search-input"
            placeholder="Search by room number, type, or floor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="room-table-container">
        <table className="room-table">
          <thead>
            <tr>
              <th>Room Number</th>
              <th>Type</th>
              <th>Floor</th>
              <th>Capacity</th>
              <th>Price/Night</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentRooms.map(room => {
              const price = room.price !== undefined ? room.price : (room.price_per_night || 0);
              const type = room.room_type || room.type || 'Standard';
              const status = room.is_available !== undefined ? (room.is_available ? 'Available' : 'Maintenance') : (room.status || 'Available');

              return (
                <tr key={room.id}>
                  <td>{room.room_number}</td>
                  <td>{type}</td>
                  <td>{room.floor || '1'}</td>
                  <td>{room.capacity || 1}</td>
                  <td>${Number(price).toFixed(2)}</td>
                  <td>
                    <span className={`status-${status.toLowerCase()}`}>
                      {status}
                    </span>
                  </td>
                  <td className="room-actions">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleOpenModal(room)}
                      title="Edit Room"
                    >
                      Edit
                    </button>
                    <button
                      className="action-btn view-details-btn"
                      onClick={() => handleViewDetails(room)}
                      title="View Details"
                    >
                      View Details
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => initiateDelete(room)}
                      title="Delete Room"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Modal for adding/editing rooms */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {currentRoom?.id ? 'Edit Room' : 'Add New Room'}
              </h2>
              <button className="close-btn" onClick={handleCloseModal}>
                &times;
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveRoom(); }} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Room Number:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentRoom?.room_number || ''}
                      onChange={(e) => setCurrentRoom({ ...currentRoom, room_number: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group half-width">
                    <label className="form-label">Room Type:</label>
                    <select
                      className="form-select"
                      value={currentRoom?.room_type || currentRoom?.type || ''}
                      onChange={(e) => setCurrentRoom({ ...currentRoom, room_type: e.target.value })}
                      required
                    >
                      <option value="">Select Type</option>
                      {roomTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Floor:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentRoom?.floor || ''}
                      onChange={(e) => setCurrentRoom({ ...currentRoom, floor: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group half-width">
                    <label className="form-label">Capacity:</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentRoom?.capacity || 1}
                      onChange={(e) => setCurrentRoom({ ...currentRoom, capacity: parseInt(e.target.value) })}
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Price per Night ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={currentRoom?.price || currentRoom?.price_per_night || 0}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, price: parseFloat(e.target.value) })}
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Amenities:</label>
                  <textarea
                    className="form-textarea"
                    value={currentRoom?.amenities || ''}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, amenities: e.target.value })}
                    placeholder="e.g. WiFi, AC, TV"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description:</label>
                  <textarea
                    className="form-textarea"
                    value={currentRoom?.description || ''}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, description: e.target.value })}
                    placeholder="Room description..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Image URL:</label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentRoom?.image_url || ''}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, image_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Status:</label>
                  <select
                    className="form-select"
                    value={currentRoom?.is_available === false ? 'Maintenance' : (currentRoom?.is_available === true ? 'Available' : (currentRoom?.status || 'Available'))}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, is_available: e.target.value === 'Available' })}
                    required
                  >
                    {roomStatuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="action-btn cancel-btn" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="action-btn add-btn">
                  {currentRoom?.id ? 'Update Room' : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for viewing room details */}
      {viewingDetails && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal">
            <div className="modal-header">
              <h2 className="modal-title">Room Details - {viewingDetails.room_number}</h2>
              <button className="close-btn" onClick={handleCloseDetails}>
                &times;
              </button>
            </div>

            <div className="modal-body">
              <div className="room-details-grid">
                <h3>Basic Information</h3>
                <p><strong>Type:</strong> {viewingDetails.room_type || viewingDetails.type}</p>
                <p><strong>Floor:</strong> {viewingDetails.floor || '1'}</p>
                <p><strong>Capacity:</strong> {viewingDetails.capacity || 1} guests</p>
                <p><strong>Price per Night:</strong> ${Number(viewingDetails.price || viewingDetails.price_per_night || 0).toFixed(2)}</p>
                <p><strong>Status:</strong> <span className={`status-${(viewingDetails.is_available !== undefined ? (viewingDetails.is_available ? 'Available' : 'Maintenance') : (viewingDetails.status || 'Available')).toLowerCase()}`}>
                  {viewingDetails.is_available !== undefined ? (viewingDetails.is_available ? 'Available' : 'Maintenance') : (viewingDetails.status || 'Available')}
                </span></p>

                {(viewingDetails.amenities) && (
                  <p className="full-width"><strong>Amenities:</strong> {viewingDetails.amenities}</p>
                )}

                {(viewingDetails.description) && (
                  <p className="full-width"><strong>Description:</strong> {viewingDetails.description}</p>
                )}

                {(viewingDetails.image_url) && (
                  <div className="image-upload">
                    <strong>Image:</strong>
                    <img src={viewingDetails.image_url} alt="Room" className="image-preview" />
                  </div>
                )}

                {/* Booking history section would go here if implemented in backend */}
                {viewingDetails.booking_history && viewingDetails.booking_history.length > 0 && (
                  <div className="booking-info">
                    <h4>Recent Bookings</h4>
                    {viewingDetails.booking_history.map((booking, index) => (
                      <p key={index}>
                        <strong>Dates:</strong> {booking.start_date} to {booking.end_date} |
                        <strong> Guest:</strong> {booking.customer_name} |
                        <strong> Status:</strong> {booking.status}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="action-btn cancel-btn" onClick={handleCloseDetails}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        itemName={roomToDelete ? `Room ${roomToDelete.room_number}` : 'this room'}
      />
    </div>
  );
};

export default RoomManagement;