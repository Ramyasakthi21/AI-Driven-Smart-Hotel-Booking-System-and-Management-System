import React from 'react';
import './Dashboard.css';
import { jsPDF } from 'jspdf';
import { useToast } from '../../../../context/ToastContext';

const PropertyPerformance = () => {
    const { success, error: toastError } = useToast();

    const kpis = [
        { label: 'ADR (Average Daily Rate)', value: '$245.50', trend: '+5.2%', icon: '📈' },
        { label: 'RevPAR', value: '$208.70', trend: '+8.1%', icon: '💰' },
        { label: 'GSS (Guest Satisfaction)', value: '4.8/5', trend: 'Stable', icon: '⭐' },
        { label: 'Staff Efficiency', value: '92%', trend: '+2.5%', icon: '⚡' }
    ];

    const handleDownload = () => {
        try {
            const doc = new jsPDF();
            doc.setFontSize(22);
            doc.setTextColor(133, 77, 14);
            doc.text('PROPERTY PERFORMANCE ANALYSIS', 105, 20, { align: 'center' });

            doc.setFontSize(14);
            doc.setTextColor(58, 42, 26);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 35);

            doc.setFontSize(12);
            let y = 50;
            kpis.forEach(kpi => {
                doc.text(`${kpi.label}: ${kpi.value} (${kpi.trend})`, 20, y);
                y += 10;
            });

            y += 10;
            doc.setFontSize(14);
            doc.text('Operational Efficiency:', 20, y);
            y += 10;
            doc.setFontSize(12);
            doc.text('Housekeeping Turnaround Time: 24 mins', 20, y);
            doc.text('Average Check-in Time: 4.5 mins', 20, y + 10);
            doc.text('Maintenance Request Resolution: 1.2 hours', 20, y + 20);

            doc.save('Property_Performance_Analysis.pdf');
            success('Performance analysis downloaded successfully!');
        } catch (err) {
            console.error(err);
            toastError('Failed to generate PDF');
        }
    };

    return (
        <div className="overview-kpis">
            <div className="dashboard-grid">
                {kpis.map((kpi, i) => (
                    <div key={i} className="dashboard-card status-card">
                        <div style={{ fontSize: '24px', marginBottom: 'var(--spacing-2)' }}>{kpi.icon}</div>
                        <h4>{kpi.label}</h4>
                        <div className="status-value">{kpi.value}</div>
                        <p className={`status-trend ${kpi.trend.includes('+') ? 'up' : ''}`}>
                            {kpi.trend} from last month
                        </p>
                    </div>
                ))}
            </div>

            <div className="dashboard-card full-width" style={{ marginTop: 'var(--spacing-8)' }}>
                <h3>Operational Efficiency</h3>
                <div className="kpi-details" style={{ marginTop: 'var(--spacing-6)' }}>
                    <div className="kpi-row" style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-4)', borderBottom: '1px solid var(--border-light)' }}>
                        <span>Housekeeping Turnaround Time</span>
                        <strong>24 mins</strong>
                    </div>
                    <div className="kpi-row" style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-4)', borderBottom: '1px solid var(--border-light)' }}>
                        <span>Average Check-in Time</span>
                        <strong>4.5 mins</strong>
                    </div>
                    <div className="kpi-row" style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-4)', borderBottom: '1px solid var(--border-light)' }}>
                        <span>Maintenance Request Resolution</span>
                        <strong>1.2 hours</strong>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 'var(--spacing-6)', display: 'flex', justifyContent: 'center' }}>
                <button
                    className="luxury-button"
                    onClick={handleDownload}
                    style={{ padding: '8px 16px', fontSize: '12px', width: 'fit-content', maxWidth: '300px' }}
                >
                    Download Performance Analysis
                </button>
            </div>
        </div>
    );
};

export default PropertyPerformance;
