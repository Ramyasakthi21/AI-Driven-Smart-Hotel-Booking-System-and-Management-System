import React, { useState, useEffect } from 'react';
import api from '../../../../services/api'; // Use configured API service
import { useToast } from '../../../../context/ToastContext';
import DeleteConfirmationModal from '../../../Common/DeleteConfirmationModal';
import Pagination from '../../../Common/Pagination';
import './BookingManagement.css';

const BookingManagement = () => {
  const { success, error: toastError } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  // Removed local error state in favor of toast
  const [showModal, setShowModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  // Removed local successMessage state in favor of toast
  const [viewingDetails, setViewingDetails] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);

  // Booking statuses (standardized to lowercase to match backend)
  const bookingStatuses = [
    'pending',
    'confirmed',
    'checked_in',
    'checked_out',
    'cancelled'
  ];

  // Fetch bookings data from API
  useEffect(() => {
    fetchBookingsData();
  }, []);

  // Apply filters whenever bookings list or filters change
  useEffect(() => {
    let result = bookings;

    // Apply status filter
    if (filterStatus) {
      result = result.filter(booking => booking.status === filterStatus);
    }

    // Apply date filter
    if (filterDate) {
      result = result.filter(booking =>
        new Date(booking.check_in_date) >= new Date(filterDate) ||
        new Date(booking.check_out_date) <= new Date(filterDate)
      );
    }

    // Apply search term filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(booking =>
        booking.booking_id.toLowerCase().includes(term) ||
        booking.customer_name.toLowerCase().includes(term) ||
        booking.room_number.toLowerCase().includes(term) ||
        booking.customer_email.toLowerCase().includes(term)
      );
    }

    setFilteredBookings(result);
  }, [bookings, filterStatus, filterDate, searchTerm]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterDate, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentBookings = filteredBookings.slice(indexOfFirstItem, indexOfLastItem);

  const fetchBookingsData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/bookings');
      // Backend returns { bookings: [...] }
      setBookings(response.data.bookings || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      toastError('Failed to fetch booking data');
      setLoading(false);
    }
  };

  const handleOpenModal = (booking = null) => {
    setCurrentBooking(booking || {
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      room_id: '',
      check_in_date: '',
      check_out_date: '',
      num_guests: 1,
      total_amount: 0,
      status: 'Pending'
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentBooking(null);
  };

  const handleSaveBooking = async () => {
    try {
      if (currentBooking.id) {
        // Update existing booking
        await api.put(`/admin/bookings/${currentBooking.id}`, currentBooking);
      } else {
        // Create new booking
        await api.post('/admin/bookings', currentBooking);
      }

      // Refresh the bookings list
      fetchBookingsData();

      // Close modal after a delay to show success message
      setTimeout(() => {
        handleCloseModal();
      }, 500);
      success(currentBooking.id ? 'Booking updated successfully!' : 'Booking created successfully!');
    } catch (err) {
      console.error('Error saving booking:', err);
      toastError(err.response?.data?.error || 'Failed to save booking');
    }
  };

  const initiateCancel = (booking) => {
    setBookingToDelete(booking);
    setShowDeleteModal(true);
  };

  const confirmCancel = async () => {
    if (!bookingToDelete) return;

    try {
      await api.put(`/admin/bookings/${bookingToDelete.id}/status`, {
        status: 'cancelled'
      });
      success('Booking cancelled successfully!');
      fetchBookingsData(); // Refresh the list
      setShowDeleteModal(false);
      setBookingToDelete(null);
    } catch (err) {
      console.error('Error cancelling booking:', err);
      toastError(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      // Use standard status format (lowercase)
      const formattedStatus = newStatus.toLowerCase().replace(' ', '_');
      await api.put(`/admin/bookings/${id}/status`, {
        status: formattedStatus
      });
      success(`Booking status updated to ${newStatus}!`);
      fetchBookingsData(); // Refresh the list
    } catch (err) {
      console.error('Error updating status:', err);
      const errorMsg = err.response?.data?.error || `Failed to update booking status to ${newStatus}`;
      toastError(errorMsg);
    }
  };

  const handleViewDetails = (booking) => {
    setViewingDetails(booking);
  };

  const handleCloseDetails = () => {
    setViewingDetails(null);
  };

  if (loading) {
    return <div className="loading">Loading bookings...</div>;
  }



  return (
    <div className="booking-management-container">
      <div className="booking-header">
        <h1 className="booking-title">Booking Management</h1>
        {/* Add Booking function removed as per request */}
      </div>

      {/* successMessage && <div className="success">{successMessage}</div> */}
      {/* error && <div className="error">{error}</div> */}

      <div className="booking-filters">
        <div className="filter-group">
          <label className="filter-label">Filter by Status:</label>
          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {bookingStatuses.map(status => (
              <option key={status} value={status}>
                {status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Filter by Date:</label>
          <input
            type="date"
            className="filter-select"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">Search:</label>
          <input
            type="text"
            className="search-input"
            placeholder="Search by booking ID, customer name, or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="booking-table-container">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Room</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Guests</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentBookings.map(booking => (
              <tr key={booking.id}>
                <td>{booking.booking_id}</td>
                <td>
                  {booking.customer_name}<br />
                  <small>{booking.customer_email}</small>
                </td>
                <td>{booking.room_number}</td>
                <td>{new Date(booking.check_in_date).toLocaleDateString()}</td>
                <td>{new Date(booking.check_out_date).toLocaleDateString()}</td>
                <td>{booking.num_guests}</td>
                <td>${booking.total_amount.toFixed(2)}</td>
                <td>
                  <span className={`status-${booking.status.toLowerCase().replace('-', '')}`}>
                    {booking.status.replace('_', ' ').charAt(0).toUpperCase() + booking.status.slice(1).replace('_', ' ')}
                  </span>
                </td>
                <td className="booking-actions">
                  <button
                    className="action-btn edit-btn"
                    onClick={() => handleOpenModal(booking)}
                    title="Edit Booking"
                  >
                    Edit
                  </button>
                  <button
                    className="action-btn view-details-btn"
                    onClick={() => handleViewDetails(booking)}
                    title="View Details"
                  >
                    View Details
                  </button>
                  {booking.status !== 'Cancelled' && booking.status !== 'Checked-Out' && (
                    <>
                      <button
                        className="action-btn cancel-btn"
                        onClick={() => initiateCancel(booking)}
                        title="Cancel Booking"
                      >
                        Cancel
                      </button>
                      <select
                        className="action-btn update-status-btn"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            handleUpdateStatus(booking.id, e.target.value);
                            e.target.value = ''; // Reset the select
                          }
                        }}
                      >
                        <option value="">Change Status</option>
                        {bookingStatuses
                          .filter(status => status !== booking.status)
                          .map(status => (
                            <option key={status} value={status}>
                              {status.replace('_', ' ').charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                            </option>
                          ))}
                      </select>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Modal for adding/editing bookings */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {currentBooking?.id ? 'Edit Booking' : 'Add New Booking'}
              </h2>
              <button className="close-btn" onClick={handleCloseModal}>
                &times;
              </button>
            </div>

            {/* successMessage && <div className="success">{successMessage}</div> */}
            {/* error && <div className="error">{error}</div> */}

            <form onSubmit={(e) => { e.preventDefault(); handleSaveBooking(); }}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Customer Name:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentBooking?.customer_name || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, customer_name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group half-width">
                    <label className="form-label">Customer Email:</label>
                    <input
                      type="email"
                      className="form-input"
                      value={currentBooking?.customer_email || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, customer_email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Customer Phone:</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={currentBooking?.customer_phone || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, customer_phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group half-width">
                    <label className="form-label">Room Number:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentBooking?.room_number || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, room_number: e.target.value })}
                      required
                      placeholder="e.g. 101"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Check In Date:</label>
                    <input
                      type="date"
                      className="form-input"
                      value={currentBooking?.check_in_date || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, check_in_date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group half-width">
                    <label className="form-label">Check Out Date:</label>
                    <input
                      type="date"
                      className="form-input"
                      value={currentBooking?.check_out_date || ''}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, check_out_date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half-width">
                    <label className="form-label">Number of Guests:</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentBooking?.num_guests || 1}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, num_guests: parseInt(e.target.value) })}
                      min="1"
                      required
                    />
                  </div>

                  <div className="form-group half-width">
                    <label className="form-label">Total Amount ($):</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={currentBooking?.total_amount || 0}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, total_amount: parseFloat(e.target.value) })}
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Status:</label>
                  <select
                    className="form-select"
                    value={currentBooking?.status || 'Pending'}
                    onChange={(e) => setCurrentBooking({ ...currentBooking, status: e.target.value })}
                    required
                  >
                    {bookingStatuses.map(status => (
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
                  {currentBooking?.id ? 'Update Booking' : 'Save Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for viewing booking details */}
      {viewingDetails && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal">
            <div className="modal-header">
              <h2 className="modal-title">Booking Details - {viewingDetails.booking_id}</h2>
              <button className="close-btn" onClick={handleCloseDetails}>
                &times;
              </button>
            </div>

            <div className="modal-body">
              <div className="booking-details-grid">
                <div className="details-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {viewingDetails.customer_name}</p>
                  <p><strong>Email:</strong> {viewingDetails.customer_email}</p>
                  <p><strong>Phone:</strong> {viewingDetails.customer_phone}</p>
                </div>

                <div className="details-section">
                  <h3>Booking Information</h3>
                  <p><strong>Room:</strong> {viewingDetails.room_number}</p>
                  <p><strong>Check-in:</strong> {new Date(viewingDetails.check_in_date).toLocaleDateString()}</p>
                  <p><strong>Check-out:</strong> {new Date(viewingDetails.check_out_date).toLocaleDateString()}</p>
                  <p><strong>Guests:</strong> {viewingDetails.num_guests}</p>
                  <p><strong>Total:</strong> ${viewingDetails.total_amount.toFixed(2)}</p>
                  <p><strong>Status:</strong> <span className={`status-${viewingDetails.status.toLowerCase().replace('-', '')}`}>{viewingDetails.status.replace('_', ' ').charAt(0).toUpperCase() + viewingDetails.status.slice(1).replace('_', ' ')}</span></p>
                </div>

                <div className="details-section full-width">
                  <h3>Payment Information</h3>
                  <p><strong>Status:</strong> {viewingDetails.payment_status || 'Not specified'}</p>
                  <p><strong>Method:</strong> {viewingDetails.payment_method || 'Not specified'}</p>
                </div>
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
        onConfirm={confirmCancel}
        title="Confirm Cancellation"
        message={`Are you sure you want to cancel the booking for ${bookingToDelete?.customer_name}?`}
        confirmText="Yes, Cancel Booking"
        cancelText="No, Keep Booking"
        isDelete={true}
      />
    </div>
  );
};

export default BookingManagement;