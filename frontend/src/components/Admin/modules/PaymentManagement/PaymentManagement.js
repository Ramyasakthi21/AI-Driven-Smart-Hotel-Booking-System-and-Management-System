import React, { useState, useEffect } from 'react';
import api from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import Pagination from '../../../Common/Pagination';
import './PaymentManagement.css';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [viewingDetails, setViewingDetails] = useState(null);
  const [hotelName, setHotelName] = useState('Grand Hotel');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const { success: toastSuccess, error: toastError } = useToast();

  const formatPaymentMethod = (method) => {
    if (!method) return 'N/A';
    if (method === 'upi') return 'UPI';
    return method.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  // Payment statuses
  const paymentStatuses = [
    'Completed',
    'Pending',
    'Failed',
    'Refunded'
  ];

  // Payment methods
  const paymentMethods = [
    'Credit Card',
    'Debit Card',
    'PayPal',
    'Bank Transfer',
    'Cash',
    'Mobile Payment'
  ];

  // Fetch payments data from API
  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const response = await api.get('/admin/settings/hotel_name');
        if (response.data && response.data.value) {
          setHotelName(response.data.value);
        }
      } catch (err) {
        console.warn('Could not fetch hotel name branding', err);
      }
    };
    fetchBranding();
    fetchPaymentsData();
  }, []);

  // Apply filters whenever payments list or filters change
  useEffect(() => {
    let result = payments;

    // Apply status filter
    if (filterStatus) {
      result = result.filter(payment => payment.status === filterStatus);
    }

    // Apply date range filter
    if (filterDateFrom) {
      result = result.filter(payment =>
        new Date(payment.created_at) >= new Date(filterDateFrom)
      );
    }

    if (filterDateTo) {
      result = result.filter(payment =>
        new Date(payment.created_at) <= new Date(filterDateTo)
      );
    }

    // Apply search term filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(payment =>
        payment.transaction_id.toLowerCase().includes(term) ||
        payment.customer_name.toLowerCase().includes(term) ||
        payment.booking_id.toLowerCase().includes(term) ||
        payment.customer_email.toLowerCase().includes(term)
      );
    }

    setFilteredPayments(result);
  }, [payments, filterStatus, filterDateFrom, filterDateTo, searchTerm]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterDateFrom, filterDateTo, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredPayments.length / ITEMS_PER_PAGE);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentPayments = filteredPayments.slice(indexOfFirstItem, indexOfLastItem);

  const fetchPaymentsData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/payments');
      // Backend returns { payments: [...], statistics: {...} }
      const rawPayments = response.data.payments || [];

      // Map payment_status to status for frontend compatibility and add fallbacks
      const mappedPayments = rawPayments.map(payment => ({
        ...payment,
        status: payment.payment_status || 'Pending'
      }));

      setPayments(mappedPayments);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching payments:', err);
      toastError(err.response?.data?.error || 'Failed to fetch payment data');
      setLoading(false);
    }
  };

  const handleViewDetails = (payment) => {
    setViewingDetails(payment);
  };

  const handleCloseDetails = () => {
    setViewingDetails(null);
  };

  const convertToCSV = (data) => {
    const headers = ['Transaction ID', 'Customer Name', 'Email', 'Booking ID', 'Amount', 'Method', 'Status', 'Date'];
    const rows = data.map(p => [
      p.transaction_id,
      p.customer_name,
      p.customer_email,
      p.booking_id,
      p.amount,
      p.payment_method,
      p.status,
      new Date(p.created_at).toLocaleDateString()
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const downloadFile = (content, fileName, contentType) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = (format) => {
    if (filteredPayments.length === 0) {
      toastError('No data available to export');
      return;
    }

    try {
      const timestamp = new Date().toISOString().split('T')[0];
      if (format === 'CSV') {
        const csvContent = convertToCSV(filteredPayments);
        downloadFile(csvContent, `payments_report_${timestamp}.csv`, 'text/csv;charset=utf-8;');
      } else if (format === 'Excel') {
        const headers = ['Transaction ID', 'Customer Name', 'Email', 'Booking ID', 'Amount', 'Method', 'Status', 'Date'];
        const dataRows = filteredPayments.map(p => [
          p.transaction_id,
          p.customer_name,
          p.customer_email,
          p.booking_id,
          p.amount,
          p.payment_method,
          p.status,
          new Date(p.created_at).toLocaleDateString()
        ]);

        const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");

        // Generate buffer and trigger download
        XLSX.writeFile(workbook, `payments_report_${timestamp}.xlsx`);
      } else if (format === 'PDF') {
        const doc = new jsPDF();

        // Add header
        doc.setFontSize(20);
        doc.setTextColor(133, 77, 14); // var(--color-primary)
        doc.text(`${hotelName} - Payment Report`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
        doc.text(`Total Records: ${filteredPayments.length}`, 14, 36);

        // Add table
        autoTable(doc, {
          startY: 45,
          head: [['Txn ID', 'Customer', 'Booking', 'Amount', 'Method', 'Status', 'Date']],
          body: filteredPayments.map(p => [
            p.transaction_id,
            p.customer_name,
            p.booking_id,
            `$${p.amount.toFixed(2)}`,
            formatPaymentMethod(p.payment_method),
            p.status,
            new Date(p.created_at).toLocaleDateString()
          ]),
          headStyles: { fillColor: [133, 77, 14], textColor: [255, 255, 255] },
          alternateRowStyles: { fillColor: [249, 250, 251] },
          margin: { top: 45 },
        });

        doc.save(`payments_report_${timestamp}.pdf`);
      }
      toastSuccess(`${format} export completed! Check your downloads.`);
    } catch (err) {
      console.error('Export error:', err);
      toastError(`Failed to export ${format}`);
    }
  };

  if (loading) {
    return <div className="loading">Loading payments...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="payment-management-container">

      <div className="export-container-compact">
        <div className="export-header-info">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <h3>Generate Reports</h3>
        </div>
        <div className="export-btn-group">
          <button className="compact-luxury-btn pdf" onClick={() => handleExport('PDF')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            PDF
          </button>
          <button className="compact-luxury-btn excel" onClick={() => handleExport('Excel')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M9 13v-1h6v1"></path><path d="M9 16v-1h6v1"></path><path d="M12 9V8"></path></svg>
            Excel
          </button>
          <button className="compact-luxury-btn csv" onClick={() => handleExport('CSV')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            CSV
          </button>
        </div>
      </div>

      <div className="payment-filters">
        <div className="filter-group">
          <label className="filter-label">Filter by Status:</label>
          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {paymentStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Date From:</label>
          <input
            type="date"
            className="filter-select" // Use consistent class
            value={filterDateFrom}
            onChange={(e) => setFilterDateFrom(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">Date To:</label>
          <input
            type="date"
            className="filter-select" // Use consistent class
            value={filterDateTo}
            onChange={(e) => setFilterDateTo(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">Search Payments:</label>
          <input
            type="text"
            className="search-input"
            placeholder="Search by ID, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Booking</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentPayments.map(payment => (
              <tr key={payment.id}>
                <td><strong>{payment.transaction_id}</strong></td>
                <td>
                  <div style={{ fontWeight: 500 }}>{payment.customer_name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{payment.customer_email}</div>
                </td>
                <td>{payment.booking_id}</td>
                <td>${payment.amount.toFixed(2)}</td>
                <td>{formatPaymentMethod(payment.payment_method)}</td>
                <td>
                  <span className={`status-${payment.status?.toLowerCase() || 'pending'}`}>
                    {payment.status}
                  </span>
                </td>
                <td>{new Date(payment.created_at).toLocaleDateString()}</td>
                <td className="payment-actions">
                  <button
                    className="action-btn view-details-btn"
                    onClick={() => handleViewDetails(payment)}
                  >
                    View
                  </button>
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

      {/* Modal for viewing payment details */}
      {viewingDetails && (
        <div className="modal-overlay">
          <div className="modal-content luxury-modal details-modal">
            <div className="modal-header">
              <h2 className="modal-title">Payment Details - {viewingDetails.transaction_id}</h2>
              <button className="close-btn" onClick={handleCloseDetails}>
                &times;
              </button>
            </div>

            <div className="payment-details-grid">
              <div className="payment-details-section">
                <h4>Transaction Information</h4>
                <div className="detail-row"><span>Transaction ID:</span> <strong>{viewingDetails.transaction_id}</strong></div>
                <div className="detail-row"><span>Amount:</span> <strong>${viewingDetails.amount?.toFixed(2)}</strong></div>
                <div className="detail-row"><span>Payment Method:</span> <strong>{formatPaymentMethod(viewingDetails.payment_method)}</strong></div>
                <div className="detail-row"><span>Status:</span> <span className={`status-${viewingDetails.status?.toLowerCase()}`}>{viewingDetails.status}</span></div>
                <div className="detail-row"><span>Date:</span> <strong>{new Date(viewingDetails.created_at).toLocaleString()}</strong></div>
              </div>

              <div className="payment-details-section">
                <h4>Customer Information</h4>
                <div className="detail-row"><span>Name:</span> <strong>{viewingDetails.customer_name}</strong></div>
                <div className="detail-row"><span>Email:</span> <strong>{viewingDetails.customer_email}</strong></div>
                <div className="detail-row"><span>Phone:</span> <strong>{viewingDetails.customer_phone || 'N/A'}</strong></div>
              </div>

              <div className="payment-details-section">
                <h4>Booking Information</h4>
                <div className="detail-row"><span>Booking ID:</span> <strong>{viewingDetails.booking_id}</strong></div>
                <div className="detail-row"><span>Room:</span> <strong>{viewingDetails.room_number}</strong></div>
                <div className="detail-row"><span>Check-in:</span> <strong>{new Date(viewingDetails.check_in_date).toLocaleDateString()}</strong></div>
                <div className="detail-row"><span>Check-out:</span> <strong>{new Date(viewingDetails.check_out_date).toLocaleDateString()}</strong></div>
              </div>

              <div className="payment-details-section">
                <h4>Additional Information</h4>
                <div className="detail-row"><span>Currency:</span> <strong>{viewingDetails.currency || 'USD'}</strong></div>
                <div className="detail-row"><span>Gateway:</span> <strong>{viewingDetails.gateway || 'N/A'}</strong></div>
                <div className="detail-row"><span>Reference:</span> <strong>{viewingDetails.reference || 'N/A'}</strong></div>
              </div>
            </div>

            <div className="modal-actions" style={{ padding: '16px 24px' }}>
              <button type="button" className="action-btn view-details-btn" onClick={handleCloseDetails}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;