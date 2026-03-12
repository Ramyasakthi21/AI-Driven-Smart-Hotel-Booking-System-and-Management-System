import React, { useState, useEffect } from 'react';
import api from '../../../../services/api';
import MainContent from '../../layout/MainContent';
import { useToast } from '../../../../context/ToastContext';
import DeleteConfirmationModal from '../../../Common/DeleteConfirmationModal';
import FeedbackTable from './FeedbackTable';
import Pagination from '../../../Common/Pagination';
import './CustomerManagement.css';

const CustomerManagement = () => {
    const { success, error: toastError } = useToast();
    const [activeTab, setActiveTab] = useState('customers'); // customers, feedback
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    // Delete Modal State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState(null);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/customers/');
            setCustomers(response.data.customers || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching customers:', error);
            toastError('Failed to fetch customers');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const filteredCustomers = customers.filter(customer => {
        const matchesSearch = customer.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone.includes(searchTerm);
        const matchesStatus = statusFilter === 'all' ||
            (statusFilter === 'active' && customer.is_active) ||
            (statusFilter === 'inactive' && !customer.is_active);
        return matchesSearch && matchesStatus;
    });

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter]);

    // Pagination logic
    const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
    const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
    const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
    const currentCustomers = filteredCustomers.slice(indexOfFirstItem, indexOfLastItem);

    const handleStatusChange = async (customerId, newStatus) => {
        try {
            await api.put(`/admin/customers/${customerId}/status`, { is_active: newStatus });
            setCustomers(prev => prev.map(cust =>
                cust.id === customerId ? { ...cust, is_active: newStatus } : cust
            ));
            success(`Customer ${newStatus ? 'activated' : 'deactivated'} successfully!`);
        } catch (error) {
            console.error('Error updating customer status:', error);
            toastError('Failed to update status');
        }
    };

    const initiateDelete = (customer) => {
        setCustomerToDelete(customer);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!customerToDelete) return;

        try {
            await api.delete(`/admin/customers/${customerToDelete.id}`);
            setCustomers(prev => prev.filter(cust => cust.id !== customerToDelete.id));
            success('Customer deleted successfully!');
            setShowDeleteModal(false);
            setCustomerToDelete(null);
            if (showModal) setShowModal(false);
        } catch (error) {
            console.error('Error deleting customer:', error);
            toastError(error.response?.data?.error || 'Failed to delete customer');
        }
    };

    const openCustomerDetails = (customer) => {
        setSelectedCustomer(customer);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedCustomer(null);
    };

    if (loading) {
        return (
            <MainContent title="Customer Management" className="customer-management-page">
                <div className="content-loading">
                    <div className="loading-spinner"></div>
                </div>
            </MainContent>
        );
    }

    return (
        <MainContent
            title="Customer Management"
            className="customer-management-page"
        >
            <div className="admin-tabs">
                <button
                    className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('customers')}
                >
                    Customers
                </button>
                <button
                    className={`tab-btn ${activeTab === 'feedback' ? 'active' : ''}`}
                    onClick={() => setActiveTab('feedback')}
                >
                    Customer Feedback
                </button>
            </div>

            {activeTab === 'feedback' ? (
                <FeedbackTable />
            ) : (
                <>
                    {/* Filters and Search - Using Global Grid Layout */}
                    <div className="customer-filters">
                        {/* ... filters ... */}
                        <div className="filter-group">
                            <label className="filter-label">Search Customers:</label>
                            <input
                                type="text"
                                placeholder="Search by name, email, or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>
                        <div className="filter-group">
                            <label className="filter-label">Filter by Status:</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="filter-select"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    {/* Customer Count Summary - Using Global Stats Grid */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">👥</div>
                            <div className="stat-info">
                                <h3>Total Customers</h3>
                                <p className="stat-value">{customers.length}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">✅</div>
                            <div className="stat-info">
                                <h3>Active Customers</h3>
                                <p className="stat-value">{customers.filter(c => c.is_active).length}</p>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">❌</div>
                            <div className="stat-info">
                                <h3>Inactive Customers</h3>
                                <p className="stat-value">{customers.filter(c => !c.is_active).length}</p>
                            </div>
                        </div>
                    </div>

                    {/* Customers Table - Using Global Table Container */}
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Bookings</th>
                                    <th>Total Spent</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentCustomers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td>
                                            <div className="customer-info">
                                                <strong>{customer.full_name}</strong>
                                                <br />
                                                <span style={{ fontSize: '12px', color: '#718096' }}>
                                                    Joined: {new Date(customer.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{customer.email}</td>
                                        <td>{customer.phone}</td>
                                        <td>{customer.booking_count || 0}</td>
                                        <td>₹{(customer.total_spent || 0).toLocaleString()}</td>
                                        <td>
                                            <span className={customer.is_active ? 'status-active' : 'status-inactive'}>
                                                {customer.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="customer-actions">
                                                <button
                                                    className="action-btn view-details-btn"
                                                    onClick={() => openCustomerDetails(customer)}
                                                >
                                                    View
                                                </button>
                                                <button
                                                    className="action-btn edit-btn"
                                                    onClick={() => handleStatusChange(customer.id, !customer.is_active)}
                                                >
                                                    {customer.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
                                                <button
                                                    className="action-btn delete-btn"
                                                    onClick={() => initiateDelete(customer)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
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

                        {filteredCustomers.length === 0 && (
                            <div className="text-center p-20">
                                <h3 style={{ color: 'var(--color-text-muted)' }}>No customers found</h3>
                            </div>
                        )}
                    </div>

                    {/* Customer Details Modal */}
                    {showModal && selectedCustomer && (
                        <div className="modal-overlay" onClick={closeModal}>
                            <div className="modal-content luxury-modal" onClick={(e) => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h2 className="modal-title">Customer Details</h2>
                                    <button className="close-btn" onClick={closeModal}>×</button>
                                </div>
                                <div className="modal-body">
                                    {/* ID and Status Row */}
                                    <div className="form-row">
                                        <div className="form-group half-width">
                                            <label className="form-label">Customer ID:</label>
                                            <input
                                                type="text"
                                                className="form-input read-only"
                                                value={`#${selectedCustomer.id}`}
                                                readOnly
                                            />
                                        </div>
                                        <div className="form-group half-width">
                                            <label className="form-label">Status:</label>
                                            <input
                                                type="text"
                                                className={`form-input read-only ${selectedCustomer.is_active ? 'text-success' : 'text-danger'}`}
                                                value={selectedCustomer.is_active ? 'Active' : 'Inactive'}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Full Name:</label>
                                        <input
                                            type="text"
                                            className="form-input read-only"
                                            value={selectedCustomer.full_name}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Email Address:</label>
                                        <input
                                            type="text"
                                            className="form-input read-only"
                                            value={selectedCustomer.email}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Phone Number:</label>
                                        <input
                                            type="text"
                                            className="form-input read-only"
                                            value={selectedCustomer.phone}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group half-width">
                                            <label className="form-label">Total Bookings:</label>
                                            <input
                                                type="text"
                                                className="form-input read-only"
                                                value={selectedCustomer.booking_count}
                                                readOnly
                                            />
                                        </div>
                                        <div className="form-group half-width">
                                            <label className="form-label">Total Spent:</label>
                                            <input
                                                type="text"
                                                className="form-input read-only"
                                                value={`₹${(selectedCustomer.total_spent || 0).toLocaleString()}`}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Member Since:</label>
                                        <input
                                            type="text"
                                            className="form-input read-only"
                                            value={new Date(selectedCustomer.created_at).toLocaleDateString()}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="modal-actions">
                                    <button className="btn btn-secondary" onClick={closeModal}>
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
                        itemName={customerToDelete?.full_name}
                    />
                </>
            )}
        </MainContent>
    );
};

export default CustomerManagement;