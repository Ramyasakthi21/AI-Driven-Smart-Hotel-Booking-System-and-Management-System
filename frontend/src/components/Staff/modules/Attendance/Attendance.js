import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './Attendance.css';

const Attendance = () => {
    const { success, error: toastError } = useToast();
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const response = await staffAPI.getAttendanceStatus();
            setStatus(response.data);
        } catch (error) {
            console.error('Failed to fetch attendance status', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClockIn = async () => {
        setActionLoading(true);
        try {
            await staffAPI.checkIn();
            success('Successfully clocked in. Have a great shift!');
            await fetchStatus();
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to clock in');
        } finally {
            setActionLoading(false);
        }
    };

    const handleClockOut = async () => {
        setActionLoading(true);
        try {
            await staffAPI.checkOut();
            success('Successfully clocked out. Rest well!');
            await fetchStatus();
        } catch (error) {
            toastError(error.response?.data?.error || 'Failed to clock out');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div>Loading attendance...</div>;

    const isCheckedIn = status?.is_checked_in;
    const session = status?.current_session;

    return (
        <div className="attendance-container">
            <div className="attendance-card">
                <div className="attendance-header">
                    <h3>Daily Attendance</h3>
                    <span className={`attendance-status ${isCheckedIn ? 'status-in' : 'status-out'}`}>
                        {isCheckedIn ? 'Currently Clocked In' : 'Currently Clocked Out'}
                    </span>
                </div>

                <div className="attendance-content">
                    {session && (
                        <div className="attendance-info">
                            <p><strong>Check In Time:</strong> {new Date(session.check_in).toLocaleTimeString()}</p>
                            {session.check_out && (
                                <p><strong>Check Out Time:</strong> {new Date(session.check_out).toLocaleTimeString()}</p>
                            )}
                            <p><strong>Status:</strong> {session.status}</p>
                        </div>
                    )}

                    <div className="attendance-controls">
                        <button
                            className="luxury-button"
                            onClick={isCheckedIn ? handleClockOut : handleClockIn}
                            style={{ width: '100%', padding: '16px' }}
                            disabled={actionLoading}
                        >
                            {actionLoading ? (isCheckedIn ? 'Clocking out...' : 'Clocking in...') : (isCheckedIn ? 'Clock Out' : 'Clock In')}
                        </button>
                    </div>
                </div>
            </div>

            <div className="attendance-history attendance-card">
                <h3>Recent Attendance History</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                    Your attendance records for the last 7 days will appear here.
                </p>
                {/* History table would go here */}
                <div style={{ marginTop: 'var(--spacing-4)', textAlign: 'center', padding: 'var(--spacing-8)', background: 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius-md)' }}>
                    No historical records found for this period.
                </div>
            </div>
        </div>
    );
};

export default Attendance;
