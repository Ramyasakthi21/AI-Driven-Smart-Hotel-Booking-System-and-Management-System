import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './Dashboard.css';

const ShiftSwapManagement = () => {
    const { success, error: toastError } = useToast();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const response = await staffAPI.getShiftSwapRequests();
            setRequests(response.data.requests);
        } catch (error) {
            console.error('Failed to fetch shift swap requests', error);
            toastError('Failed to fetch shift swap requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (requestId, status) => {
        try {
            await staffAPI.updateShiftSwapStatus(requestId, status);
            // Update local state
            setRequests(requests.map(req =>
                req.id === requestId ? { ...req, status } : req
            ));
            success(`Request ${status} successfully`);
        } catch (error) {
            console.error(`Failed to ${status} request`, error);
            toastError(`Failed to ${status} the request`);
        }
    };

    if (loading) return <div className="loading">Loading requests...</div>;

    const pendingRequests = requests.filter(r => r.status === 'pending');
    const processedRequests = requests.filter(r => r.status !== 'pending');

    return (
        <div className="shift-swap-management">
            <div className="dashboard-card full-width">
                <div className="attendance-header">
                    <h3>Pending Shift Swap Requests</h3>
                    <div className="stats-badge">Pending: {pendingRequests.length}</div>
                </div>

                <div className="requests-list" style={{ marginTop: 'var(--spacing-6)' }}>
                    {pendingRequests.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: 'var(--spacing-8)', color: 'var(--text-tertiary)' }}>
                            No pending shift swap requests.
                        </p>
                    ) : (
                        <div className="table-responsive">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Staff Member</th>
                                        <th>Shift Details</th>
                                        <th>Reason</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingRequests.map(req => (
                                        <tr key={req.id}>
                                            <td className="font-semibold">{req.staff_name}</td>
                                            <td>
                                                <div>{req.shift_date}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{req.shift_details}</div>
                                            </td>
                                            <td style={{ maxWidth: '250px', fontSize: '13px' }}>{req.reason}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                                                    <button
                                                        className="luxury-button"
                                                        style={{ background: 'var(--status-success)', padding: '6px 12px', fontSize: '11px' }}
                                                        onClick={() => handleAction(req.id, 'approved')}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        className="luxury-button"
                                                        style={{ background: 'var(--status-error)', padding: '6px 12px', fontSize: '11px' }}
                                                        onClick={() => handleAction(req.id, 'rejected')}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {processedRequests.length > 0 && (
                <div className="dashboard-card full-width" style={{ marginTop: 'var(--spacing-8)' }}>
                    <h3>Processed Requests</h3>
                    <div className="table-responsive" style={{ marginTop: 'var(--spacing-4)' }}>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Staff Member</th>
                                    <th>Shift</th>
                                    <th>Status</th>
                                    <th>Processed On</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processedRequests.map(req => (
                                    <tr key={req.id}>
                                        <td>{req.staff_name}</td>
                                        <td>{req.shift_date} ({req.shift_details})</td>
                                        <td>
                                            <span className={`badge ${req.status === 'approved' ? 'luxury-badge-success' : 'luxury-badge-error'}`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td style={{ fontSize: '12px' }}>{new Date(req.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShiftSwapManagement;
