import React from 'react';

const PaymentSummary = ({ roomPrice, numNights, taxes, discount = 0 }) => {
    const subtotal = roomPrice * numNights;
    const taxAmount = subtotal * (taxes / 100);
    const total = subtotal + taxAmount - discount;

    return (
        <div className="payment-summary-card luxury-card" style={{ padding: '20px', background: '#fcfaf5', marginBottom: '20px', border: '1px solid #e5e0d0' }}>
            <h4 style={{ margin: '0 0 15px 0', color: 'var(--color-primary)', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Payment Summary</h4>
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Room Rate ({numNights} nights)</span>
                <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Taxes ({taxes}%)</span>
                <span>₹{taxAmount.toFixed(2)}</span>
            </div>
            {discount > 0 && (
                <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#16a34a' }}>
                    <span>Discount</span>
                    <span>-₹{discount.toFixed(2)}</span>
                </div>
            )}
            <div className="summary-total" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', paddingTop: '10px', borderTop: '2px solid #e5e0d0', fontWeight: 'bold', fontSize: '18px' }}>
                <span>Total Amount</span>
                <span>₹{total.toFixed(2)}</span>
            </div>
        </div>
    );
};

export default PaymentSummary;
