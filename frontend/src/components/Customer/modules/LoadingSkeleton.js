import React from 'react';
import '../Customer.css';

const LoadingSkeleton = () => {
    return (
        <div className="skeleton-grid" style={{ display: 'grid', gap: '20px' }}>
            {[1, 2, 3].map(i => (
                <div key={i} className="booking-card skeleton-card" style={{ height: '180px', position: 'relative', overflow: 'hidden' }}>
                    <div className="skeleton-line" style={{ width: '30%', height: '24px', marginBottom: '20px' }}></div>
                    <div className="skeleton-line" style={{ width: '80%', height: '18px', marginBottom: '10px' }}></div>
                    <div className="skeleton-line" style={{ width: '60%', height: '18px', marginBottom: '10px' }}></div>
                    <div className="skeleton-line" style={{ width: '40%', height: '18px', marginBottom: '20px' }}></div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div className="skeleton-line" style={{ width: '100px', height: '36px' }}></div>
                        <div className="skeleton-line" style={{ width: '100px', height: '36px' }}></div>
                    </div>
                    <div className="shimmer-effect"></div>
                </div>
            ))}
        </div>
    );
};

export default LoadingSkeleton;
