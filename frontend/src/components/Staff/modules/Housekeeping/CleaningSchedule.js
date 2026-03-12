import React, { useState } from 'react';
import '../Dashboard/Dashboard.css';

const CleaningSchedule = () => {
    // Mock Schedule Data for Housekeeping
    const [schedule, setSchedule] = useState([
        { id: 1, day: 'Today', shift: '08:00 - 16:00', area: 'Second Floor', tasks: '10 Checkouts, 5 Stay-overs', staff: 'Sarah J.' },
        { id: 2, day: 'Tomorrow', shift: '08:00 - 16:00', area: 'Second Floor', tasks: 'Routine Cleaning', staff: 'Sarah J.' },
        { id: 3, day: 'Wed', shift: '08:00 - 16:00', area: 'Lobby & Public', tasks: 'Deep Clean', staff: 'Team A' },
    ]);

    return (
        <div className="staff-module-container">
            <div className="dashboard-card full-width">
                <div className="module-header" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <h2>My Cleaning Schedule</h2>
                    <p style={{ color: 'var(--text-tertiary)' }}>Assigned shifts and designated areas.</p>
                </div>

                <div className="table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Day</th>
                                <th>Shift Time</th>
                                <th>Area / Zone</th>
                                <th>Expected Tasks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {schedule.map(shift => (
                                <tr key={shift.id}>
                                    <td className="font-semibold">{shift.day}</td>
                                    <td>{shift.shift}</td>
                                    <td>{shift.area}</td>
                                    <td>{shift.tasks}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CleaningSchedule;
