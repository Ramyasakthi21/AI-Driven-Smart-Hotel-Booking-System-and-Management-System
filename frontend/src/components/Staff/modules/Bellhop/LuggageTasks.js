import React, { useState } from 'react';
import { useToast } from '../../../../context/ToastContext';
import '../Dashboard/Dashboard.css';

const LuggageTasks = () => {
    const { success, error: toastError } = useToast();
    const [tasks, setTasks] = useState([
        {
            id: 1,
            guest_name: 'Sarah Johnson',
            room_number: '102',
            task_type: 'pickup',
            location: 'Lobby',
            pieces: 3,
            status: 'pending',
            priority: 'high',
            notes: 'Fragile items - handle with care',
            created_at: '2026-02-04 09:00 AM'
        },
        {
            id: 2,
            guest_name: 'Michael Chen',
            room_number: '201',
            task_type: 'delivery',
            location: 'Room 201',
            pieces: 2,
            status: 'in-progress',
            priority: 'medium',
            notes: 'Heavy suitcases',
            created_at: '2026-02-04 09:30 AM'
        },
        {
            id: 3,
            guest_name: 'Emily Rodriguez',
            room_number: '301',
            task_type: 'storage',
            location: 'Storage Room B',
            pieces: 5,
            status: 'completed',
            priority: 'low',
            notes: 'Long-term storage',
            created_at: '2026-02-04 08:00 AM'
        }
    ]);

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        guest_name: '',
        room_number: '',
        task_type: 'pickup',
        location: '',
        pieces: 1,
        priority: 'medium',
        notes: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        const newTask = {
            id: tasks.length + 1,
            ...formData,
            status: 'pending',
            created_at: new Date().toLocaleString()
        };

        setTasks([newTask, ...tasks]);
        success('Luggage task created successfully!');
        setShowModal(false);
        setFormData({
            guest_name: '',
            room_number: '',
            task_type: 'pickup',
            location: '',
            pieces: 1,
            priority: 'medium',
            notes: ''
        });
    };

    const updateTaskStatus = (id, newStatus) => {
        setTasks(tasks.map(t =>
            t.id === id ? { ...t, status: newStatus } : t
        ));
        success(`Task marked as ${newStatus}!`);
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'luxury-badge-warning',
            'in-progress': 'luxury-badge-info',
            completed: 'luxury-badge-success',
            cancelled: 'luxury-badge-error'
        };
        return badges[status] || 'luxury-badge-info';
    };

    const getPriorityBadge = (priority) => {
        const badges = {
            low: 'luxury-badge-success',
            medium: 'luxury-badge-info',
            high: 'luxury-badge-error'
        };
        return badges[priority] || 'luxury-badge-info';
    };

    const getTaskIcon = (type) => {
        const icons = {
            pickup: '📤',
            delivery: '📥',
            storage: '🏪',
            transfer: '🔄'
        };
        return icons[type] || '📦';
    };

    const pendingCount = tasks.filter(t => t.status === 'pending').length;
    const inProgressCount = tasks.filter(t => t.status === 'in-progress').length;

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                    <div>
                        <h2 className="module-title">Luggage Tasks</h2>
                        <p className="module-subtitle">Manage guest luggage pickup, delivery, and storage</p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div className="badge luxury-badge-warning">{pendingCount} Pending</div>
                        <div className="badge luxury-badge-info">{inProgressCount} In Progress</div>
                        <button
                            className="luxury-button"
                            onClick={() => setShowModal(true)}
                            style={{ padding: '10px 20px', width: 'fit-content' }}
                        >
                            + New Task
                        </button>
                    </div>
                </div>

                {/* Tasks Table */}
                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Guest</th>
                                <th>Room</th>
                                <th>Location</th>
                                <th>Pieces</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Notes</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map(task => (
                                <tr key={task.id}>
                                    <td style={{ fontSize: '24px', textAlign: 'center' }}>
                                        {getTaskIcon(task.task_type)}
                                    </td>
                                    <td className="font-semibold">{task.guest_name}</td>
                                    <td className="font-mono">{task.room_number}</td>
                                    <td>{task.location}</td>
                                    <td style={{ textAlign: 'center', fontWeight: '600' }}>{task.pieces}</td>
                                    <td>
                                        <span className={`badge ${getPriorityBadge(task.priority)}`}>
                                            {task.priority.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(task.status)}`}>
                                            {task.status.replace('-', ' ').toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={{ maxWidth: '200px', fontSize: '12px', color: '#666' }}>
                                        {task.notes || '-'}
                                    </td>
                                    <td>
                                        {task.status === 'pending' && (
                                            <button
                                                className="luxury-button"
                                                onClick={() => updateTaskStatus(task.id, 'in-progress')}
                                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                            >
                                                Start
                                            </button>
                                        )}
                                        {task.status === 'in-progress' && (
                                            <button
                                                className="luxury-button"
                                                onClick={() => updateTaskStatus(task.id, 'completed')}
                                                style={{ padding: '6px 12px', fontSize: '12px' }}
                                            >
                                                Complete
                                            </button>
                                        )}
                                        {task.status === 'completed' && (
                                            <span style={{ fontSize: '12px', color: '#666' }}>✓ Done</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Task Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content luxury-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3>Create Luggage Task</h3>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Guest Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.guest_name}
                                        onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Room Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.room_number}
                                        onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Task Type *
                                    </label>
                                    <select
                                        value={formData.task_type}
                                        onChange={(e) => setFormData({ ...formData, task_type: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    >
                                        <option value="pickup">Pickup</option>
                                        <option value="delivery">Delivery</option>
                                        <option value="storage">Storage</option>
                                        <option value="transfer">Transfer</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Location *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        required
                                        placeholder="e.g., Lobby, Room 201, Storage Room A"
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Number of Pieces *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.pieces}
                                        onChange={(e) => setFormData({ ...formData, pieces: parseInt(e.target.value) })}
                                        required
                                        min="1"
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Priority
                                    </label>
                                    <select
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500' }}>
                                        Notes
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        rows="3"
                                        placeholder="Any special instructions..."
                                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                </div>
                            </div>

                            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="luxury-button-secondary"
                                    style={{ padding: '10px 20px' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="luxury-button"
                                    style={{ padding: '10px 20px' }}
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LuggageTasks;
