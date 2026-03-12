import React from 'react';

const PaymentMethodSelector = ({ selectedMethod, onSelect }) => {
    const methods = [
        { id: 'credit_card', name: 'Credit Card', icon: '💳' },
        { id: 'debit_card', name: 'Debit Card', icon: '💳' },
        { id: 'upi', name: 'UPI', icon: '📱' },
        { id: 'netbanking', name: 'Net Banking', icon: '🏦' },
    ];

    return (
        <div className="payment-methods" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Select Payment Method</label>
            <div className="methods-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                {methods.map(method => (
                    <div
                        key={method.id}
                        className={`method-card ${selectedMethod === method.id ? 'active' : ''}`}
                        onClick={() => onSelect(method.id)}
                        style={{
                            padding: '12px',
                            border: `2px solid ${selectedMethod === method.id ? 'var(--color-primary)' : '#e5e7eb'}`,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.2s ease',
                            background: selectedMethod === method.id ? '#fcfaf5' : '#fff'
                        }}
                    >
                        <div style={{ fontSize: '24px', marginBottom: '4px' }}>{method.icon}</div>
                        <div style={{ fontSize: '14px', fontWeight: selectedMethod === method.id ? 600 : 400 }}>{method.name}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PaymentMethodSelector;
