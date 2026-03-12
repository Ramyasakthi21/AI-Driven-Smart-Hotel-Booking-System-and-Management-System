import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import BranchForm from './BranchForm';
import './BranchManagement.css';
import Toast from '../../../Common/Toast';
import DeleteConfirmationModal from '../../../Common/DeleteConfirmationModal';

const BranchList = () => {
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [viewBranch, setViewBranch] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    // Toast show helper
    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
    };

    useEffect(() => {
        fetchBranches();
    }, []);

    const fetchBranches = async () => {
        try {
            const response = await adminAPI.getAllBranches();
            setBranches(response.data);
            setLoading(false);
        } catch (error) {
            showToast(error.response?.data?.error || 'Failed to fetch branches', 'error');
            setLoading(false);
        }
    };

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [branchToDelete, setBranchToDelete] = useState(null);

    const handleCreate = () => {
        setSelectedBranch(null);
        setShowModal(true);
    };

    const handleEdit = (branch) => {
        setSelectedBranch(branch);
        setShowModal(true);
    };

    const handleDeleteClick = (branch) => {
        setBranchToDelete(branch);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!branchToDelete) return;
        try {
            await adminAPI.deleteBranch(branchToDelete.id);
            showToast('Branch deleted successfully', 'success');
            fetchBranches();
            setShowDeleteModal(false);
            setBranchToDelete(null);
        } catch (error) {
            showToast(error.response?.data?.error || 'Failed to delete branch', 'error');
        }
    };

    const handleFormSubmit = async (formData) => {
        try {
            if (selectedBranch) {
                await adminAPI.updateBranch(selectedBranch.id, formData);
                showToast('Branch updated successfully', 'success');
            } else {
                await adminAPI.createBranch(formData);
                showToast('Branch created successfully', 'success');
            }
            setShowModal(false);
            fetchBranches();
        } catch (error) {
            showToast(error.response?.data?.error || 'Operation failed', 'error');
        }
    };

    const handleViewStats = async (branchId) => {
        try {
            const response = await adminAPI.getBranch(branchId);
            setViewBranch(response.data);
            setShowModal(false);
        } catch (error) {
            showToast('Failed to fetch branch details', 'error');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="branch-management">
            <div className="branch-header">
                <h2>Branch Management</h2>
                <button className="add-branch-btn" onClick={handleCreate}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Branch
                </button>
            </div>

            <div className="branches-grid">
                {branches.map(branch => (
                    <div key={branch.id} className="branch-card" onClick={() => handleViewStats(branch.id)} style={{ cursor: 'pointer' }}>
                        <div className="branch-card-header">
                            <h3 className="branch-name">{branch.name}</h3>
                            <span className={`branch-status ${branch.is_active ? 'active' : 'inactive'}`}>
                                {branch.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        <div className="branch-details">
                            <div className="branch-detail-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                                {branch.address}
                            </div>
                            <div className="branch-detail-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                </svg>
                                {branch.phone}
                            </div>
                            <div className="branch-detail-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="12" cy="7" r="4"></circle>
                                </svg>
                                Manager: {branch.manager_name}
                            </div>
                            <div className="branch-detail-item">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                                </svg>
                                Rooms: {branch.total_rooms}
                            </div>
                        </div>
                        <div className="branch-actions" onClick={(e) => e.stopPropagation()}>
                            <button className="action-btn edit-btn" onClick={() => handleEdit(branch)}>Edit</button>
                            <button className="action-btn delete-btn" onClick={() => handleDeleteClick(branch)}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Branch Stats Modal */}
            {viewBranch && (
                <div className="modal-overlay" onClick={() => setViewBranch(null)}>
                    <div className="modal-content branch-stats-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-header-title">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                                    <line x1="12" y1="22.08" x2="12" y2="12"></line>
                                </svg>
                                <h2>{viewBranch.name} - Statistics</h2>
                            </div>
                            <button className="close-btn" onClick={() => setViewBranch(null)}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <div className="stat-icon staff-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                            <circle cx="9" cy="7" r="4"></circle>
                                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <h3>Total Staff</h3>
                                        <p>{viewBranch.stats?.total_staff || 0}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon room-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <h3>Total Rooms</h3>
                                        <p>{viewBranch.total_rooms || 0}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon book-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                            <line x1="16" y1="2" x2="16" y2="6"></line>
                                            <line x1="8" y1="2" x2="8" y2="6"></line>
                                            <line x1="3" y1="10" x2="21" y2="10"></line>
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <h3>Active Bookings</h3>
                                        <p>{viewBranch.stats?.total_bookings || 0}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon revenue-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="12" y1="1" x2="12" y2="23"></line>
                                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <h3>Total Revenue</h3>
                                        <p>${(viewBranch.stats?.total_revenue || 0).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon occupancy-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="20" x2="18" y2="10"></line>
                                            <line x1="12" y1="20" x2="12" y2="4"></line>
                                            <line x1="6" y1="20" x2="6" y2="14"></line>
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <h3>Occupancy Rate</h3>
                                        <p>{viewBranch.stats?.occupancy_rate || 0}%</p>
                                    </div>
                                </div>
                            </div>

                            <div className="branch-info-section">
                                <div className="section-header">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <line x1="12" y1="16" x2="12" y2="12"></line>
                                        <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                    </svg>
                                    <h3>Branch Details</h3>
                                </div>
                                <div className="info-list">
                                    <div className="info-item">
                                        <span className="info-label">Manager</span>
                                        <span className="info-value">{viewBranch.manager_name}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Phone</span>
                                        <span className="info-value">{viewBranch.phone}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Address</span>
                                        <span className="info-value text-right">{viewBranch.address}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showModal && (
                <BranchForm
                    branch={selectedBranch}
                    onClose={() => setShowModal(false)}
                    onSubmit={handleFormSubmit}
                />
            )}

            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                itemName={branchToDelete?.name}
            />

            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
            )}
        </div>
    );
};

export default BranchList;
