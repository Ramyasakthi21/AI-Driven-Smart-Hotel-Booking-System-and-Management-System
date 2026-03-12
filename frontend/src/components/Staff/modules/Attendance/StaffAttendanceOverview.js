import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import './Attendance.css';

const StaffAttendanceOverview = () => {
    const { success, error: toastError } = useToast();
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllAttendance = async () => {
            try {
                const response = await staffAPI.getAllAttendance();
                setAttendance(response.data.attendance);
            } catch (error) {
                console.error('Failed to fetch all attendance records', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllAttendance();
    }, []);

    const handleExport = () => {
        if (attendance.length === 0) {
            toastError('No records to export');
            return;
        }

        try {
            const headers = ['Staff Member', 'Check In', 'Check Out', 'Status', 'Notes'];
            const data = attendance.map(rec => [
                rec.user_name,
                rec.check_in ? new Date(rec.check_in).toLocaleString() : '-',
                rec.check_out ? new Date(rec.check_out).toLocaleString() : '-',
                rec.status,
                rec.notes || '-'
            ]);

            const csvContent = [
                headers.join(','),
                ...data.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            success('Attendance data exported as CSV!');
        } catch (err) {
            console.error(err);
            toastError('Failed to export data');
        }
    };

    if (loading) return <div className="loading">Loading attendance records...</div>;

    return (
        <div className="attendance-container">
            <div className="attendance-card full-width">
                <div className="attendance-header">
                    <h3>Staff Attendance Report</h3>
                    <div className="stats-badge">Total Records: {attendance.length}</div>
                </div>

                <div className="attendance-content">
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Staff Member</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                    <th>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendance.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center">No attendance records found.</td>
                                    </tr>
                                ) : (
                                    attendance.map(record => (
                                        <tr key={record.id}>
                                            <td className="font-semibold">{record.user_name}</td>
                                            <td>{record.check_in ? new Date(record.check_in).toLocaleString() : '-'}</td>
                                            <td>{record.check_out ? new Date(record.check_out).toLocaleString() : '-'}</td>
                                            <td>
                                                <span className={`status-badge ${record.status}`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td>{record.notes || '-'}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 'var(--spacing-6)', display: 'flex', justifyContent: 'center' }}>
                <button
                    className="luxury-button"
                    onClick={handleExport}
                    style={{ padding: '10px 24px', fontSize: '14px', minWidth: '220px' }}
                >
                    Export Attendance Data
                </button>
            </div>
        </div>
    );
};

export default StaffAttendanceOverview;
