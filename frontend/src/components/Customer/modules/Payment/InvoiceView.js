import React from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // Import directly

const InvoiceView = ({ invoice, onClose }) => {
    if (!invoice) return null;

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const downloadPDF = () => {
        const doc = new jsPDF();

        // Set font
        doc.setFont('helvetica');

        // Header - Hotel Name
        doc.setFontSize(22);
        doc.setTextColor(133, 77, 14); // Primary color
        doc.text('RD Serenity Hotel', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('123 Serenity Blvd, Beach Side', 105, 27, { align: 'center' });
        doc.text('contact@rdserenity.com', 105, 32, { align: 'center' });

        // Invoice Title
        doc.setFontSize(18);
        doc.setTextColor(0, 0, 0);
        doc.text('INVOICE', 20, 50);

        // Invoice Details
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`Invoice No: ${invoice.invoice_number}`, 20, 58);
        doc.text(`Date: ${formatDate(invoice.issue_date)}`, 20, 64);

        // Bill To Section
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('BILL TO', 20, 80);

        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(invoice.customer_name, 20, 88);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(invoice.customer_email, 20, 94);

        // Booking Reference
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('BOOKING REF', 150, 80);

        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text(invoice.booking_ref, 150, 88);

        // Table
        const tableData = [
            [
                `${invoice.room_details.room_type} Room\nRoom No: ${invoice.room_details.room_number}`,
                `${formatDate(invoice.stay_dates.check_in)}\nto\n${formatDate(invoice.stay_dates.check_out)}`,
                `Rs. ${invoice.base_amount.toFixed(2)}`
            ]
        ];

        autoTable(doc, {
            startY: 110,
            head: [['Description', 'Dates', 'Amount']],
            body: tableData,
            theme: 'grid',
            headStyles: {
                fillColor: [133, 77, 14],
                textColor: [255, 255, 255],
                fontSize: 9, // Reduced font size
                fontStyle: 'bold',
                halign: 'left',
                cellPadding: 4 // Reduced padding
            },
            bodyStyles: {
                fontSize: 9, // Reduced font size
                textColor: [51, 65, 85],
                cellPadding: 4, // Reduced padding
                valign: 'middle'
            },
            columnStyles: {
                0: { cellWidth: 90 }, // Increased Description width
                1: { cellWidth: 60, halign: 'center' },
                2: { cellWidth: 30, halign: 'right', fontStyle: 'bold' }
            },
            margin: { left: 20, right: 20 },
            didParseCell: (data) => {
                if (data.section === 'body') {
                    data.cell.styles.lineWidth = 0.1;
                    data.cell.styles.lineColor = [226, 232, 240];
                }
            }
        });

        // Get the Y position after the table
        const finalY = doc.lastAutoTable.finalY + 20;

        // Totals Section
        const totalsX = 130;
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Subtotal:', totalsX, finalY);
        doc.setTextColor(0, 0, 0);
        doc.text(`Rs. ${invoice.base_amount.toFixed(2)}`, 190, finalY, { align: 'right' });

        doc.setTextColor(100, 100, 100);
        doc.text('Tax (12%):', totalsX, finalY + 8);
        doc.setTextColor(0, 0, 0);
        doc.text(`Rs. ${invoice.tax_amount.toFixed(2)}`, 190, finalY + 8, { align: 'right' });

        // Total with background
        doc.setFillColor(248, 250, 252);
        doc.rect(totalsX - 5, finalY + 15, 65, 12, 'F');

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('Total:', totalsX, finalY + 23);
        doc.setTextColor(133, 77, 14);
        doc.text(`Rs. ${invoice.total_amount.toFixed(2)}`, 190, finalY + 23, { align: 'right' });

        // Footer
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text('Thank you for staying with us!', 105, 270, { align: 'center' });

        // Save the PDF
        doc.save(`Invoice_${invoice.invoice_number}.pdf`);
    };

    return (
        <div className="invoice-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="invoice-content luxury-card" style={{ maxWidth: '800px', width: '100%', maxHeight: '90vh', overflowY: 'auto', background: '#fff', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#999', zIndex: 10 }}
                >
                    &times;
                </button>

                <div className="invoice-header" style={{ borderBottom: '2px solid #f1f5f9', padding: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                        <h1 style={{ color: 'var(--color-primary)', margin: '0 0 8px 0', fontSize: '28px' }}>INVOICE</h1>
                        <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>Invoice No: <strong>{invoice.invoice_number}</strong></p>
                        <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>Date: {formatDate(invoice.issue_date)}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h2 style={{ fontSize: '20px', margin: '0 0 4px 0' }}>RD Serenity Hotel</h2>
                        <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '14px' }}>123 Serenity Blvd, Beach Side</p>
                        <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '14px' }}>contact@rdserenity.com</p>
                    </div>
                </div>

                <div className="invoice-body" style={{ padding: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
                        <div>
                            <h4 style={{ margin: '0 0 10px 0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', color: '#94a3b8' }}>Bill To</h4>
                            <p style={{ fontWeight: 600, margin: '0 0 4px 0', fontSize: '18px' }}>{invoice.customer_name}</p>
                            <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>{invoice.customer_email}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h4 style={{ margin: '0 0 10px 0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', color: '#94a3b8' }}>Booking Ref</h4>
                            <p style={{ fontWeight: 600, margin: 0, fontSize: '18px' }}>{invoice.booking_ref}</p>
                        </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <th style={{ textAlign: 'left', padding: '12px 0', color: '#64748b', fontSize: '14px' }}>Description</th>
                                <th style={{ textAlign: 'center', padding: '12px 0', color: '#64748b', fontSize: '14px' }}>Dates</th>
                                <th style={{ textAlign: 'right', padding: '12px 0', color: '#64748b', fontSize: '14px' }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ padding: '20px 0', verticalAlign: 'top' }}>
                                    <p style={{ fontWeight: 600, margin: '0 0 4px 0' }}>{invoice.room_details.room_type} Room</p>
                                    <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>Room No: {invoice.room_details.room_number}</p>
                                </td>
                                <td style={{ padding: '20px 0', textAlign: 'center', verticalAlign: 'top' }}>
                                    <p style={{ fontSize: '14px', margin: 0 }}>{formatDate(invoice.stay_dates.check_in)}</p>
                                    <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', margin: 0 }}>to</p>
                                    <p style={{ fontSize: '14px', margin: 0 }}>{formatDate(invoice.stay_dates.check_out)}</p>
                                </td>
                                <td style={{ padding: '20px 0', textAlign: 'right', fontWeight: 600, verticalAlign: 'top' }}>
                                    ₹{invoice.base_amount.toFixed(2)}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div style={{ marginLeft: 'auto', width: '100%', maxWidth: '300px', borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>Subtotal</span>
                            <span style={{ fontWeight: 600 }}>₹{invoice.base_amount.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>Tax (12%)</span>
                            <span style={{ fontWeight: 600 }}>₹{invoice.tax_amount.toFixed(2)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', background: '#f8fafc', padding: '15px' }}>
                            <span style={{ fontWeight: 700 }}>Total</span>
                            <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>₹{invoice.total_amount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className="invoice-footer" style={{ padding: '40px', background: '#f8fafc', textAlign: 'center', borderTop: '1px solid #e2e8f0' }}>
                    <p style={{ margin: '0 0 10px 0', color: 'var(--color-text-muted)', fontSize: '14px' }}>Thank you for staying with us!</p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button className="btn-download-pdf" onClick={downloadPDF} style={{ padding: '10px 24px' }}>
                            📥 Download PDF
                        </button>
                        <button className="luxury-button secondary" onClick={onClose} style={{ padding: '10px 24px' }}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoiceView;
