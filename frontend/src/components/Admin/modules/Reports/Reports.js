import React, { useState, useEffect, useCallback } from 'react';
import api, { adminAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import './Reports.css';
import BranchComparison from '../Dashboard/BranchComparison';

const Reports = () => {
  const [reportType, setReportType] = useState('bookings');
  const [dateFrom, setDateFrom] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [reportData, setReportData] = useState(null);
  const [hotelName, setHotelName] = useState('Grand Hotel');
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const { error: toastError, success: toastSuccess } = useToast();

  const COLORS = ['#854d0e', '#d97706', '#f59e0b', '#fbbf24', '#fcd34d', '#fef3c7'];

  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = `/admin/reports/${reportType}?date_from=${dateFrom}&date_to=${dateTo}&branch_id=${selectedBranch}`;
      const response = await api.get(endpoint);
      setReportData(response.data.report);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching report:', err);
      toastError('Failed to generate report. Please check date range.');
      setLoading(false);
    }
  }, [reportType, dateFrom, dateTo, selectedBranch, toastError]);

  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const response = await api.get('/admin/settings/hotel_name');
        if (response.data && response.data.value) {
          setHotelName(response.data.value);
        }
      } catch (err) {
        console.warn('Could not fetch hotel name branding', err);
      }
    };

    const fetchBranches = async () => {
      try {
        const response = await adminAPI.getAllBranches();
        setBranches(response.data);
      } catch (err) {
        console.error("Failed to fetch branches", err);
      }
    };

    fetchBranding();
    fetchBranches();
    fetchReportData();
  }, [fetchReportData]);

  const handleExport = (format) => {
    if (!reportData) return;
    toastSuccess(`Preparing ${format} export...`);

    setTimeout(() => {
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `${reportType}_report_${timestamp}`;

      if (format === 'PDF') {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.setTextColor(133, 77, 14);
        doc.text(`${hotelName} - ${reportType.toUpperCase()} Report`, 14, 22);

        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Date Range: ${dateFrom} to ${dateTo}`, 14, 30);

        let stats = [];
        if (reportType === 'bookings') stats = [['Total Bookings', reportData.total_bookings]];
        if (reportType === 'payments') stats = [['Total Revenue', `$${reportData.total_amount}`]];
        if (reportType === 'customers') stats = [['Total Customers', reportData.total_customers]];
        if (reportType === 'occupancy') stats = [['Occupancy Rate', `${reportData.occupancy_rate}%`]];

        autoTable(doc, {
          startY: 40,
          head: [['Metric', 'Value']],
          body: stats,
          theme: 'striped',
          headStyles: { fillColor: [133, 77, 14] }
        });

        doc.save(`${filename}.pdf`);
      } else if (format === 'CSV' || format === 'Excel') {
        const worksheet = XLSX.utils.json_to_sheet([reportData]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Report Summary");
        XLSX.writeFile(workbook, `${filename}.${format === 'CSV' ? 'csv' : 'xlsx'}`);
      }
      toastSuccess('Export successful!');
    }, 1000);
  };

  const renderBookingsReport = () => {
    if (!reportData) return null;

    if (reportData.total_bookings === 0) {
      return (
        <div className="export-skeleton">
          <div className="loader-text">No booking data found for the selected period.</div>
        </div>
      );
    }

    const dailyData = Object.entries(reportData.daily_bookings || {}).map(([date, count]) => ({
      date, count
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    const statusData = Object.entries(reportData.status_breakdown || {}).map(([status, value]) => ({
      name: status, value
    }));

    return (
      <>
        <div className="reports-stats-grid">
          <div className="report-stat-card">
            <span className="report-stat-label">Total Bookings</span>
            <div className="report-stat-value">{reportData.total_bookings}</div>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-label">Top Status</span>
            <div className="report-stat-value">{Object.keys(reportData.status_breakdown || {})[0] || 'N/A'}</div>
          </div>
        </div>

        {/* Branch Comparison Analytics - only if All Branches selected */}
        {!selectedBranch && reportData.branch_breakdown && (
          <div style={{ marginBottom: '32px' }}>
            <BranchComparison data={reportData.branch_breakdown} />
          </div>
        )}

        <div className="charts-container">
          <div className="chart-card">
            <div className="chart-header"><h3 className="chart-title">Daily Bookings Trend</h3></div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#854d0e" fill="#fef3c7" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-header"><h3 className="chart-title">Status Breakdown</h3></div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="value" label>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </>
    );
  };

  const renderPaymentsReport = () => {
    if (!reportData) return null;

    if (reportData.total_payments === 0) {
      return (
        <div className="export-skeleton">
          <div className="loader-text">No financial transaction data found for the selected period.</div>
        </div>
      );
    }

    const dailyTrends = Object.entries(reportData.daily_totals || {}).map(([date, amount]) => ({
      date, amount
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    const methodData = Object.entries(reportData.method_breakdown || {}).map(([method, data]) => ({
      name: method, value: data.total
    }));

    return (
      <>
        <div className="reports-stats-grid">
          <div className="report-stat-card">
            <span className="report-stat-label">Total Revenue</span>
            <div className="report-stat-value">${reportData.total_amount?.toLocaleString()}</div>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-label">Avg. Transaction</span>
            <div className="report-stat-value">${reportData.average_payment?.toFixed(2)}</div>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-label">Total Payments</span>
            <div className="report-stat-value">{reportData.total_payments}</div>
          </div>
        </div>

        {/* Branch Comparison Chart - only if All Branches selected */}
        {!selectedBranch && reportData.branch_breakdown && (
          <div style={{ marginBottom: '32px' }}>
            <BranchComparison data={reportData.branch_breakdown} />
          </div>
        )}

        <div className="charts-container">
          <div className="chart-card">
            <div className="chart-header"><h3 className="chart-title">Revenue Forecast</h3></div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#d97706" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <div className="chart-header"><h3 className="chart-title">Payment Methods</h3></div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={methodData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#854d0e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </>
    );
  };

  const renderOccupancyReport = () => {
    if (!reportData) return null;

    if (!reportData.room_type_occupancy || Object.keys(reportData.room_type_occupancy).length === 0) {
      return (
        <div className="export-skeleton">
          <div className="loader-text">No occupancy data available for the selected period.</div>
        </div>
      );
    }

    const chartData = Object.entries(reportData.room_type_occupancy).map(([type, data]) => ({
      name: type, rate: data.occupancy_rate
    }));

    return (
      <>
        <div className="reports-stats-grid">
          <div className="report-stat-card">
            <span className="report-stat-label">Overall Occupancy</span>
            <div className="report-stat-value">{reportData.occupancy_rate}%</div>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-label">Occupied Room Days</span>
            <div className="report-stat-value">{reportData.occupied_room_days}</div>
          </div>
        </div>

        {/* Branch Comparison Analytics - only if All Branches selected */}
        {!selectedBranch && reportData.branch_breakdown && (
          <div style={{ marginBottom: '32px' }}>
            <BranchComparison data={reportData.branch_breakdown} />
          </div>
        )}

        <div className="charts-container" style={{ gridTemplateColumns: '1fr' }}>
          <div className="chart-card">
            <div className="chart-header"><h3 className="chart-title">Occupancy by Room Type</h3></div>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="rate" fill="#d97706" radius={[0, 4, 4, 0]} label={{ position: 'right', formatter: (v) => `${v}%` }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </>
    );
  };

  const renderContent = () => {
    if (loading) return <div className="export-skeleton"><div className="loader-text">Generating specialized report...</div></div>;
    if (!reportData) return null;

    switch (reportType) {
      case 'bookings': return renderBookingsReport();
      case 'payments': return renderPaymentsReport();
      case 'occupancy': return renderOccupancyReport();
      case 'customers':
        if (!reportData.top_customers || reportData.top_customers.length === 0) {
          return (
            <div className="export-skeleton">
              <div className="loader-text">No customer activity found for the selected period.</div>
            </div>
          );
        }
        return (
          <div className="report-table-section">
            {/* Branch Comparison Analytics - only if All Branches selected */}
            {!selectedBranch && reportData.branch_breakdown && (
              <div style={{ marginBottom: '32px' }}>
                <BranchComparison data={reportData.branch_breakdown} />
              </div>
            )}

            <div className="section-header"><h3 className="section-title">Top Responding Customers</h3></div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Bookings</th>
                    <th>Total Spent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.top_customers?.map(customer => (
                    <tr key={customer.customer_id}>
                      <td><strong>{customer.full_name}</strong></td>
                      <td>{customer.email}</td>
                      <td>{customer.total_bookings}</td>
                      <td>${customer.total_spent.toLocaleString()}</td>
                      <td><span className={`status-${customer.is_active ? 'active' : 'inactive'}`}>{customer.is_active ? 'Active' : 'Inactive'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="reports-container">
      <div className="reports-header" style={{ padding: '0 32px' }}>
        <h1 className="reports-title">Operational Reports</h1>
        <p className="reports-subtitle">Financial and performance insights</p>
      </div>

      <div className="reports-controls">
        <div className="filter-group report-type-selector">
          <label className="filter-label">Report Category</label>
          <select className="filter-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="bookings">Booking Analytics</option>
            <option value="payments">Financial Summary</option>
            <option value="customers">Customer Insights</option>
            <option value="occupancy">Occupancy Performance</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">Branch</label>
          <select
            className="filter-select"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
          >
            <option value="">All Branches (Comparison)</option>
            {branches.map(branch => (
              <option key={branch.id} value={branch.id}>{branch.name}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label">From</label>
          <input type="date" className="filter-select" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>

        <div className="filter-group">
          <label className="filter-label">To</label>
          <input type="date" className="filter-select" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="action-btn edit-btn" onClick={() => handleExport('PDF')}>PDF</button>
          <button className="action-btn view-details-btn" onClick={() => handleExport('CSV')}>CSV</button>
          <button className="action-btn activate-btn" onClick={() => handleExport('Excel')}>Excel</button>
        </div>
      </div>

      {renderContent()}
    </div>
  );
};

export default Reports;