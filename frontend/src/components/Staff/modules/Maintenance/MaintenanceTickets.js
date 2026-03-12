import React, { useState } from 'react';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const MaintenanceTickets = () => {
    const { success } = useToast();
    // Mock Data
    const [tickets, setTickets] = useState([
        { id: 'T-1001', location: 'Room 304', issue: 'AC Not Cooling', priority: 'high', status: 'open', reportedBy: 'Housekeeping' },
        { id: 'T-1002', location: 'Lobby', issue: 'Flickering Light', priority: 'low', status: 'in-progress', reportedBy: 'Reception' },
        { id: 'T-1003', location: 'Pool Area', issue: 'Filter Pump Noise', priority: 'medium', status: 'open', reportedBy: 'Manager' },
        { id: 'T-1004', location: 'Room 205', issue: 'TV Signal Lost', priority: 'medium', status: 'resolved', reportedBy: 'Guest' },
    ]);

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        location: '',
        issue: '',
        priority: 'medium'
    });

    const handleStatusUpdate = (id, newStatus) => {
        setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
        success(`Ticket ${id} marked as ${newStatus}`);
    };

    const handleCreateTicket = (e) => {
        e.preventDefault();
        const newTicket = {
            id: `T-${1000 + tickets.length + 1}`,
            location: formData.location,
            issue: formData.issue,
            priority: formData.priority,
            status: 'open',
            reportedBy: 'Staff'
        };
        setTickets([...tickets, newTicket]);
        setShowModal(false);
        setFormData({ location: '', issue: '', priority: 'medium' });
        success('Maintenance ticket created successfully');
    };

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Maintenance Tickets</h2>
                        <p className="module-subtitle">Manage and track guest and property maintenance requests</p>
                    </div>
                    <button className="luxury-button" onClick={() => setShowModal(true)} style={{ width: 'fit-content' }}>+ New Ticket</button>
                </div>

                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Ticket ID</th>
                                <th>Location</th>
                                <th>Issue</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.map(ticket => (
                                <tr key={ticket.id}>
                                    <td className="font-mono">{ticket.id}</td>
                                    <td><strong>{ticket.location}</strong></td>
                                    <td>{ticket.issue}</td>
                                    <td>
                                        <span className={`badge ${ticket.priority === 'high' ? 'luxury-badge-error' : ticket.priority === 'medium' ? 'luxury-badge-warning' : 'luxury-badge-info'}`}>
                                            {ticket.priority.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            color: ticket.status === 'resolved' ? 'var(--status-success)' :
                                                ticket.status === 'in-progress' ? 'var(--gold-primary)' : 'var(--text-primary)',
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase',
                                            fontSize: '12px'
                                        }}>
                                            {ticket.status}
                                        </span>
                                    </td>
                                    <td>
                                        {ticket.status !== 'resolved' && (
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                {ticket.status === 'open' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(ticket.id, 'in-progress')}
                                                        className="luxury-button"
                                                        style={{ padding: '6px 12px', fontSize: '12px', width: 'fit-content' }}
                                                    >
                                                        Start
                                                    </button>
                                                )}
                                                {ticket.status === 'in-progress' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(ticket.id, 'resolved')}
                                                        className="luxury-button"
                                                        style={{ padding: '6px 12px', fontSize: '12px', background: 'var(--status-success)', borderColor: 'var(--status-success)', width: 'fit-content' }}
                                                    >
                                                        Resolve
                                                    </button>
                                                )}
                                            </div>
                                        )}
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
                            <h3 className="modal-title">Create Maintenance Ticket</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleCreateTicket}>
                            <div className="form-group mb-4">
                                <label className="filter-label">Location (Room / Area)</label>
                                <input
                                    type="text"
                                    className="filter-select"
                                    placeholder="e.g. Room 302"
                                    required
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                            </div>
                            <div className="form-group mb-4">
                                <label className="filter-label">Priority</label>
                                <select
                                    className="filter-select"
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div className="form-group mb-4">
                                <label className="filter-label">Issue Description</label>
                                <textarea
                                    className="filter-select"
                                    style={{ height: '100px', paddingTop: '10px' }}
                                    placeholder="Describe the issue..."
                                    required
                                    value={formData.issue}
                                    onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="luxury-button-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="luxury-button">Create Ticket</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MaintenanceTickets;
