import React, { useState } from 'react';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const AssetIssues = () => {
    const { success } = useToast();
    // Mock Data for Assets
    const [assets, setAssets] = useState([
        { id: 'A-5001', name: 'Washing Machine #1', room: 'Laundry', issue: 'Drum alignment error', priority: 'high', status: 'reported' },
        { id: 'A-5002', name: 'Smart TV 55"', room: 'Room 402', issue: 'Remote not responding', priority: 'low', status: 'fixed' },
        { id: 'A-5003', name: 'Elevator B', room: 'South Wing', issue: 'Slow door closure', priority: 'medium', status: 'inspecting' },
        { id: 'A-5004', name: 'Industrial Oven', room: 'Main Kitchen', issue: 'Temperature sensor failure', priority: 'critical', status: 'reported' },
    ]);

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        room: '',
        issue: '',
        priority: 'medium'
    });

    const handleStatusUpdate = (id, newStatus) => {
        setAssets(assets.map(a => a.id === id ? { ...a, status: newStatus } : a));
        success(`Asset status updated to ${newStatus}`);
    };

    const handleReportIssue = (e) => {
        e.preventDefault();
        const newAsset = {
            id: `A-${5000 + assets.length + 1}`,
            name: formData.name,
            room: formData.room,
            issue: formData.issue,
            priority: formData.priority,
            status: 'reported'
        };
        setAssets([...assets, newAsset]);
        setShowModal(false);
        setFormData({ name: '', room: '', issue: '', priority: 'medium' });
        success('Asset issue reported successfully');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'reported': return 'var(--status-error)';
            case 'inspecting': return 'var(--gold-primary)';
            case 'fixed': return 'var(--status-success)';
            default: return 'var(--text-secondary)';
        }
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Asset Issue Management</h2>
                        <p className="module-subtitle">Track and resolve technical issues with property assets</p>
                    </div>
                    <button className="luxury-button" onClick={() => setShowModal(true)} style={{ width: 'fit-content' }}>+ Report Issue</button>
                </div>

                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Asset ID</th>
                                <th>Asset Name</th>
                                <th>Location</th>
                                <th>Issue Description</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map(asset => (
                                <tr key={asset.id}>
                                    <td className="font-mono">{asset.id}</td>
                                    <td><strong>{asset.name}</strong></td>
                                    <td>{asset.room}</td>
                                    <td>{asset.issue}</td>
                                    <td>
                                        <span className={`badge ${asset.priority === 'critical' ? 'luxury-badge-error' :
                                            asset.priority === 'high' ? 'luxury-badge-warning' :
                                                'luxury-badge-info'
                                            }`}>
                                            {asset.priority.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            color: getStatusColor(asset.status),
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase',
                                            fontSize: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}>
                                            <span style={{
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                background: getStatusColor(asset.status)
                                            }}></span>
                                            {asset.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {asset.status === 'reported' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(asset.id, 'inspecting')}
                                                    className="luxury-button"
                                                    style={{ padding: '6px 12px', fontSize: '11px', width: 'fit-content' }}
                                                >
                                                    Inspect
                                                </button>
                                            )}
                                            {asset.status === 'inspecting' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(asset.id, 'fixed')}
                                                    className="luxury-button"
                                                    style={{ padding: '6px 12px', fontSize: '11px', background: 'var(--status-success)', borderColor: 'var(--status-success)', width: 'fit-content' }}
                                                >
                                                    Mark Fixed
                                                </button>
                                            )}
                                            {asset.status === 'fixed' && (
                                                <button
                                                    className="luxury-button"
                                                    disabled
                                                    style={{ padding: '6px 12px', fontSize: '11px', opacity: 0.5, cursor: 'not-allowed', width: 'fit-content' }}
                                                >
                                                    Completed
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content luxury-modal">
                        <div className="modal-header">
                            <h3 className="modal-title">Report Asset Issue</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleReportIssue}>
                            <div className="form-group mb-4">
                                <label className="filter-label">Asset Name</label>
                                <input
                                    type="text"
                                    className="filter-select"
                                    placeholder="e.g. Washing Machine #2"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group half-width">
                                    <label className="filter-label">Location</label>
                                    <input
                                        type="text"
                                        className="filter-select"
                                        placeholder="e.g. Laundry Room"
                                        required
                                        value={formData.room}
                                        onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                                    />
                                </div>
                                <div className="form-group half-width">
                                    <label className="filter-label">Priority</label>
                                    <select
                                        className="filter-select"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group mb-4">
                                <label className="filter-label">Issue Description</label>
                                <textarea
                                    className="filter-select"
                                    style={{ height: '100px', paddingTop: '10px' }}
                                    placeholder="Describe the problem..."
                                    required
                                    value={formData.issue}
                                    onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="luxury-button-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="luxury-button">Report Issue</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssetIssues;
