import React, { useState } from 'react';
import { staffAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import ShiftSwapModal from './ShiftSwapModal';
import './Dashboard.css';

const ShiftSchedule = () => {
    const { success, error: toastError } = useToast();
    const [schedule] = useState([
        { id: 1, day: 'Monday', date: 'Feb 02', shift: 'Morning', hours: '08:00 AM - 04:00 PM', status: 'upcoming' },
        { id: 2, day: 'Tuesday', date: 'Feb 03', shift: 'Morning', hours: '08:00 AM - 04:00 PM', status: 'upcoming' },
        { id: 3, day: 'Wednesday', date: 'Feb 04', shift: 'Evening', hours: '04:00 PM - 12:00 AM', status: 'upcoming' },
        { id: 4, day: 'Thursday', date: 'Feb 05', shift: 'Off', hours: '-', status: 'off' },
        { id: 5, day: 'Friday', date: 'Feb 06', shift: 'Night', hours: '12:00 AM - 08:00 AM', status: 'upcoming' }
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedShift, setSelectedShift] = useState(null);

    const handleRequestClick = (item) => {
        setSelectedShift(item);
        setIsModalOpen(true);
    };

    const handleConfirmSwap = async (reason) => {
        try {
            await staffAPI.requestShiftSwap({
                shift_date: selectedShift.date,
                shift_details: `${selectedShift.day} - ${selectedShift.shift} (${selectedShift.hours})`,
                reason: reason || 'Personal reasons'
            });
            success('Your swap request has been sent to the manager for approval.');
            setIsModalOpen(false);
        } catch (error) {
            console.error('Failed to submit swap request', error);
            toastError('Failed to send request. Please try again.');
        }
    };

    return (
        <div className="shift-schedule">
            <div className="dashboard-card full-width">
                <div className="attendance-header">
                    <h3>Weekly Shift Schedule</h3>
                    <div className="badge luxury-badge-info">Feb 02 - Feb 08, 2026</div>
                </div>

                <div className="schedule-list" style={{ marginTop: 'var(--spacing-6)' }}>
                    <div className="table-responsive">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Day</th>
                                    <th>Date</th>
                                    <th>Shift</th>
                                    <th>Hours</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {schedule.map(item => (
                                    <tr key={item.id}>
                                        <td className="font-semibold">{item.day}</td>
                                        <td>{item.date}</td>
                                        <td>
                                            <span className={`badge ${item.shift === 'Off' ? 'luxury-badge-error' : 'luxury-badge-success'}`}>
                                                {item.shift}
                                            </span>
                                        </td>
                                        <td>{item.hours}</td>
                                        <td>
                                            {item.shift !== 'Off' && (
                                                <button
                                                    className="luxury-button"
                                                    style={{ padding: '6px 12px', fontSize: '12px' }}
                                                    onClick={() => handleRequestClick(item)}
                                                >
                                                    Request Swap
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <ShiftSwapModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleConfirmSwap}
                shiftDetails={selectedShift ? `${selectedShift.day} ${selectedShift.date} (${selectedShift.shift})` : ''}
            />
        </div>
    );
};

export default ShiftSchedule;
