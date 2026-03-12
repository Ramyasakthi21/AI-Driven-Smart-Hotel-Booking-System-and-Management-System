import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../../services/api';
import './StaffPerformance.css';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar
} from 'recharts';

const StaffPerformance = () => {
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [calculating, setCalculating] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await adminAPI.getStaffPerformanceStats();
            if (response.data && response.data.length > 0) {
                setStats(response.data);
                setLoading(false);
            } else {
                console.log('No stats found, auto-calculating...');
                handleRecalculate();
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            setLoading(false);
        }
    };

    const handleRecalculate = async () => {
        setCalculating(true);
        try {
            const response = await adminAPI.calculateStaffScores();
            setStats(response.data.data);
        } catch (error) {
            console.error('Analysis failed:', error);
        } finally {
            setCalculating(false);
            setLoading(false);
        }
    };

    const getLevelClass = (level) => {
        if (!level) return 'average';
        return level.toLowerCase().split(' ')[0] === 'needs' ? 'improvement' : level.toLowerCase();
    };

    if (loading) return <div className="loader-container">Loading Analytics...</div>;

    // Top 3 Performers
    const topPerformers = stats.slice(0, 3);

    // Average Metrics for Charts
    const branchComparisonData = stats.reduce((acc, curr) => {
        const branch = curr.branch_name || 'Main';
        if (!acc[branch]) acc[branch] = { name: branch, score: 0, count: 0 };
        acc[branch].score += curr.productivity_score;
        acc[branch].count += 1;
        return acc;
    }, {});

    const chartData = Object.values(branchComparisonData).map(b => ({
        name: b.name,
        avgScore: Math.round(b.score / b.count)
    }));

    return (
        <div className="staff-analytics-container">
            <div className="analytics-header" style={{ justifyContent: 'flex-end', marginBottom: '20px' }}>
                <button
                    className={`recalculate-btn ${calculating ? 'analyzing' : ''}`}
                    onClick={handleRecalculate}
                    disabled={calculating}
                >
                    {calculating ? 'Running AI Model...' : '🔄 Recalculate AI Scores'}
                </button>
            </div>

            {/* Top Performers Cards */}
            <div className="top-performers">
                {topPerformers.map((staff, index) => (
                    <div key={staff.id} className={`performer-card ${getLevelClass(staff.performance_level)}`}>
                        <div className="performer-avatar">
                            {index === 0 ? '🏆' : index === 1 ? '🥈' : '🥉'}
                        </div>
                        <div className="performer-info">
                            <h3>{staff.staff_name}</h3>
                            <p className="performer-role">{staff.branch_name}</p>
                            <div className="performer-score">
                                <span className="score-badge">
                                    {staff.productivity_score}% Productive
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                    ({staff.performance_level})
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Low Performance Alerts */}
            {stats.some(s => s.productivity_score < 50) && (
                <div style={{
                    marginBottom: '30px',
                    padding: '16px',
                    background: '#fef2f2',
                    border: '1px solid #fee2e2',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#991b1b'
                }}>
                    <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                    <div>
                        <strong>Attention Required:</strong> {stats.filter(s => s.productivity_score < 50).length} staff members are performing below standard. Check the detailed table for specific metrics.
                    </div>
                </div>
            )}

            {/* Charts Section */}
            <div className="analytics-charts">
                <div className="chart-card">
                    <h3>Performance Distribution by Staff</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.slice(0, 10)}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="staff_name" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Bar dataKey="productivity_score" fill="#6366f1" radius={[4, 4, 0, 0]} name="AI Score" />
                            <Bar dataKey="attendance_score" fill="#10b981" radius={[4, 4, 0, 0]} name="Attendance" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-card">
                    <h3>Branch Comparison</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData.length > 0 ? chartData : [{ name: 'Main', avgScore: 0 }]}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="name" />
                            <PolarRadiusAxis domain={[0, 100]} />
                            <Radar name="Avg Score" dataKey="avgScore" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                            <Tooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="performance-table-container">
                <table className="performance-table">
                    <thead>
                        <tr>
                            <th>Staff Name</th>
                            <th>Role / Branch</th>
                            <th>Attendance</th>
                            <th>Tasks Completed</th>
                            <th>Avg Response</th>
                            <th>Efficiency Rating</th>
                            <th>AI Score</th>
                            <th>Level</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.map(staff => (
                            <tr key={staff.id}>
                                <td>{staff.staff_name}</td>
                                <td>{staff.branch_name}</td>
                                <td>
                                    <span style={{
                                        color: staff.attendance_score >= 90 ? '#16a34a' : '#d97706',
                                        fontWeight: 500
                                    }}>
                                        {staff.attendance_score}%
                                    </span>
                                </td>
                                <td>{staff.tasks_completed}</td>
                                <td>{staff.avg_response_time} min</td>
                                <td>⭐ {staff.efficiency_rating}</td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{
                                            width: '100px',
                                            height: '8px',
                                            background: '#e2e8f0',
                                            borderRadius: '4px',
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{
                                                width: `${staff.productivity_score}%`,
                                                height: '100%',
                                                background: staff.productivity_score >= 80 ? '#10b981' : staff.productivity_score >= 60 ? '#f59e0b' : '#ef4444'
                                            }} />
                                        </div>
                                        <span style={{ fontWeight: 600 }}>{staff.productivity_score}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={`score-badge ${getLevelClass(staff.performance_level)}`}>
                                        {staff.performance_level}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StaffPerformance;
