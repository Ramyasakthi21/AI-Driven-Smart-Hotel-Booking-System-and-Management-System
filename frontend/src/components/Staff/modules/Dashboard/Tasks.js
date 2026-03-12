import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import './Dashboard.css';

const StaffTasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', priority: 'medium', due: 'Today' });

    // Mock initial tasks data with role assignments
    const defaultTasks = [
        { id: 1, title: 'Approve Shift Swaps', priority: 'high', status: 'pending', due: 'Today', role: 'Manager' },
        { id: 2, title: 'Review Weekly Revenue', priority: 'medium', status: 'in-progress', due: 'Friday', role: 'Manager' },
        { id: 3, title: 'Process Group Check-in', priority: 'high', status: 'pending', due: '2:00 PM', role: 'Receptionist' },
        { id: 4, title: 'Update Guest Preferences', priority: 'low', status: 'completed', due: '11:00 AM', role: 'Receptionist' },
        { id: 5, title: 'Clean Room 304 (Checkout)', priority: 'high', status: 'pending', due: '1:00 PM', role: 'Housekeeping' },
        { id: 6, title: 'Restock 2nd Floor Linen', priority: 'medium', status: 'in-progress', due: '4:00 PM', role: 'Housekeeping' },
        { id: 7, title: 'Book Dinner for Mr. Smith', priority: 'medium', status: 'pending', due: '6:00 PM', role: 'Concierge' },
        { id: 8, title: 'Arrange Airport Transport', priority: 'high', status: 'completed', due: 'Today', role: 'Concierge' },
        { id: 9, title: 'Fix AC in Gym', priority: 'high', status: 'pending', due: 'ASAP', role: 'Maintenance' },
        { id: 10, title: 'Pool Filter Check', priority: 'medium', status: 'completed', due: 'Morning', role: 'Maintenance' },
        { id: 11, title: 'Staff Meeting', priority: 'medium', status: 'pending', due: 'Friday 9 AM', role: 'All' }
    ];

    // Load tasks whenever user ID changes
    useEffect(() => {
        if (!user?.id) return;
        const savedKey = `staff_tasks_${user.id}`;
        const saved = localStorage.getItem(savedKey);

        if (saved) {
            setTasks(JSON.parse(saved));
        } else {
            // Filter initial tasks based on logged-in user's role
            const filtered = defaultTasks.filter(task =>
                task.role === user.role ||
                task.role === 'All' ||
                (user.role === 'admin' && task.role === 'Manager')
            );
            setTasks(filtered);
        }
    }, [user?.id, user?.role]);

    // Save tasks whenever they change
    useEffect(() => {
        if (user?.id && tasks.length > 0) {
            localStorage.setItem(`staff_tasks_${user.id}`, JSON.stringify(tasks));
        }
    }, [tasks, user?.id]);

    const toggleTask = (id) => {
        setTasks(prev => prev.map(task => {
            if (task.id === id) {
                const newStatus = task.status === 'completed' ? 'pending' : 'completed';
                return { ...task, status: newStatus };
            }
            return task;
        }));
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        if (!newTask.title) return;

        const task = {
            id: Date.now(),
            ...newTask,
            status: 'pending',
            role: user?.role || 'All'
        };

        setTasks(prev => [task, ...prev]);
        setNewTask({ title: '', priority: 'medium', due: 'Today' });
        setShowForm(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'var(--status-success)';
            case 'in-progress': return 'var(--gold-primary)';
            default: return 'var(--text-tertiary)';
        }
    };

    return (
        <div className="tasks-module">
            <div className="dashboard-card full-width">
                <div className="attendance-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--spacing-4)'
                }}>
                    <h3 style={{ margin: 0 }}>My Tasks & Assignments</h3>
                    <button
                        className="luxury-button-secondary compact-btn"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? '✕ Cancel' : '+ New Task'}
                    </button>
                </div>

                {showForm && (
                    <form onSubmit={handleAddTask} className="task-form" style={{
                        marginTop: 'var(--spacing-4)',
                        marginBottom: 'var(--spacing-6)',
                        padding: 'var(--spacing-4)',
                        background: 'rgba(201, 164, 92, 0.05)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 'var(--spacing-4)'
                    }}>
                        <input
                            type="text"
                            placeholder="What needs to be done?"
                            value={newTask.title}
                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            required
                            className="luxury-input"
                            style={{
                                padding: '10px',
                                border: '1px solid var(--border-light)',
                                borderRadius: '4px',
                                background: 'white'
                            }}
                        />
                        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '11px', display: 'block', marginBottom: '4px', color: 'var(--text-tertiary)' }}>Priority</label>
                                <select
                                    value={newTask.priority}
                                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                    style={{ width: '100%', padding: '10px', border: '1px solid var(--border-light)', borderRadius: '4px', background: 'white' }}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '11px', display: 'block', marginBottom: '4px', color: 'var(--text-tertiary)' }}>Due Time</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 5:00 PM"
                                    value={newTask.due}
                                    onChange={(e) => setNewTask({ ...newTask, due: e.target.value })}
                                    style={{ width: '100%', padding: '10px', border: '1px solid var(--border-light)', borderRadius: '4px', background: 'white' }}
                                />
                            </div>
                        </div>
                        <button type="submit" className="luxury-button" style={{ width: '100%', marginTop: '4px' }}>Add This Task</button>
                    </form>
                )}

                <div className="tasks-list">
                    {tasks.map(task => (
                        <div key={task.id} className="task-item" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: 'var(--spacing-4) 0',
                            borderBottom: '1px solid var(--border-light)',
                            gap: 'var(--spacing-4)',
                            opacity: task.status === 'completed' ? 0.7 : 1,
                            transition: 'all 0.3s ease'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)', flex: 1 }}>
                                <input
                                    type="checkbox"
                                    checked={task.status === 'completed'}
                                    onChange={() => toggleTask(task.id)}
                                    style={{ cursor: 'pointer', width: '20px', height: '20px' }}
                                />
                                <div onClick={() => toggleTask(task.id)} style={{ cursor: 'pointer', flex: 1 }}>
                                    <h4 style={{
                                        margin: '0 0 4px 0',
                                        fontSize: '15px',
                                        color: task.status === 'completed' ? 'var(--text-tertiary)' : 'var(--text-primary)',
                                        textDecoration: task.status === 'completed' ? 'line-through' : 'none'
                                    }}>
                                        {task.title}
                                    </h4>
                                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Due: {task.due}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)', minWidth: '150px', justifyContent: 'flex-end' }}>
                                <span className={`priority-badge ${task.priority}`} style={{
                                    padding: '3px 10px',
                                    borderRadius: '12px',
                                    fontSize: '10px',
                                    fontWeight: 'bold',
                                    letterSpacing: '0.05em',
                                    textTransform: 'uppercase',
                                    background: task.priority === 'high' ? 'rgba(239, 68, 68, 0.1)' : task.priority === 'medium' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                    color: task.priority === 'high' ? 'var(--status-error)' : task.priority === 'medium' ? 'var(--gold-primary)' : '#3b82f6'
                                }}>
                                    {task.priority}
                                </span>
                                <span style={{
                                    color: getStatusColor(task.status),
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    minWidth: '80px',
                                    textAlign: 'right'
                                }}>
                                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                </span>
                            </div>
                        </div>
                    ))}
                    {tasks.length === 0 && (
                        <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: 'var(--spacing-10)' }}>
                            No tasks found. Click "New Task" to create one.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StaffTasks;
