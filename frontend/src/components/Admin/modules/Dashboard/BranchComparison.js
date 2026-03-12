import React from 'react';
import './BranchComparison.css';

const BranchComparison = ({ data }) => {
    if (!data || data.length === 0) return (
        <div className="branch-comparison-container-luxury">
            <h2 className="text-center">No Comparison Data Available</h2>
        </div>
    );

    // Analytical calculations
    const sortedData = [...data].sort((a, b) => b.revenue - a.revenue);
    const topPerformer = sortedData[0];
    const maxRevenue = topPerformer.revenue || 1;
    const totalRevenue = data.reduce((acc, curr) => acc + curr.revenue, 0) || 1;
    const totalBookings = data.reduce((acc, curr) => acc + curr.count, 0) || 1;

    return (
        <div className="branch-comparison-container-luxury">
            <div className="comparison-header">
                <div className="header-main">
                    <h2>Cross-Branch Performance Analysis</h2>
                    <p>Comparative valuation across all hotel properties</p>
                </div>
                <div className="network-summary">
                    <div className="summary-item">
                        <span>Total Network Revenue</span>
                        <strong>${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                    </div>
                </div>
            </div>

            <div className="analytical-grid">
                {sortedData.map((branch, index) => {
                    const share = (branch.revenue / totalRevenue) * 100;
                    const revenueGap = topPerformer.revenue - branch.revenue;
                    const performanceIndex = (branch.revenue / maxRevenue) * 100;

                    return (
                        <div key={branch.id} className={`branch-analytics-card ${index === 0 ? 'top-leader' : ''}`}>
                            {index === 0 && <div className="leader-badge">Top Performer</div>}

                            <div className="card-top">
                                <div className="branch-info">
                                    <span className="branch-index">#{index + 1}</span>
                                    <h3 className="branch-name">{branch.name}</h3>
                                </div>
                                <div className="revenue-box">
                                    <span className="amount-label">Revenue</span>
                                    <span className="amount-value">${branch.revenue.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="card-metrics">
                                <div className="metric-row">
                                    <div className="metric">
                                        <span className="label">Contribution</span>
                                        <span className="value">{share.toFixed(1)}%</span>
                                    </div>
                                    <div className="metric">
                                        <span className="label">Bookings</span>
                                        <span className="value">{branch.count}</span>
                                    </div>
                                    <div className="metric text-right">
                                        <span className="label">Gap to Leader</span>
                                        <span className={`value ${revenueGap > 0 ? 'gap-negative' : 'gap-stable'}`}>
                                            {revenueGap === 0 ? 'Leader' : `-$${revenueGap.toLocaleString()}`}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="performance-viz">
                                <div className="viz-track">
                                    <div
                                        className="viz-fill"
                                        style={{ width: `${performanceIndex}%` }}
                                    >
                                        <div className="shimmer"></div>
                                    </div>
                                </div>
                                <div className="viz-labels">
                                    <span>Scale to Leader</span>
                                    <span>{performanceIndex.toFixed(0)}%</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BranchComparison;
