import React, { useState } from 'react';
import PaymentSummary from './PaymentSummary';
import PaymentMethodSelector from './PaymentMethodSelector';
import PaymentStatus from './PaymentStatus';
import { paymentAPI } from '../../../../services/api';
import { useToast } from '../../../../context/ToastContext';

const PaymentModal = ({ booking, isOpen, onClose, onSuccess }) => {
    const [step, setStep] = useState('payment'); // payment, gateway, processing, status
    const [method, setMethod] = useState('debit_card');
    const [status, setStatus] = useState('idle');
    const [transactionId, setTransactionId] = useState(null);
    const [cardData, setCardData] = useState({ number: '', name: '', expiry: '', cvc: '' });
    const [upiId, setUpiId] = useState('');
    const { success, error } = useToast();

    if (!isOpen || !booking) return null;

    const handleNextStep = () => {
        setStep('gateway');
    };

    const handleProcessPayment = async () => {
        // Simple validation
        if (method.includes('card')) {
            if (!cardData.number || !cardData.cvc) {
                error('Please enter valid card details');
                return;
            }
        } else if (method === 'upi') {
            if (!upiId.includes('@')) {
                error('Please enter a valid UPI ID');
                return;
            }
        }

        setStep('processing');
        try {
            const initiateRes = await paymentAPI.initiate({
                booking_id: booking.id,
                payment_method: method
            });

            await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate bank processing

            const verifyRes = await paymentAPI.verify({
                transaction_id: initiateRes.data.transaction_id,
                success: true
            });

            setTransactionId(initiateRes.data.transaction_id);
            setStatus('success');
            setStep('status');
            success('Payment successfully processed!');
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error('Payment error:', err);
            setStatus('failure');
            setStep('status');
            error(err.response?.data?.error || 'Payment failed');
        }
    };

    const renderGateway = () => {
        if (method.includes('card')) {
            return (
                <div className="gateway-form" style={{ padding: '20px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <h3 style={{ marginBottom: '15px', color: '#374151' }}>Enter {method === 'debit_card' ? 'Debit' : 'Credit'} Card Details</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div>
                            <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '5px' }}>Card Number</label>
                            <input type="text" placeholder="XXXX XXXX XXXX XXXX" className="luxury-input" value={cardData.number} onChange={(e) => setCardData({ ...cardData, number: e.target.value })} style={{ width: '100%', padding: '12px' }} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '5px' }}>Expiry Date</label>
                                <input type="text" placeholder="MM/YY" className="luxury-input" value={cardData.expiry} onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })} style={{ width: '100%', padding: '12px' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '5px' }}>CVV</label>
                                <input type="password" placeholder="***" className="luxury-input" value={cardData.cvc} onChange={(e) => setCardData({ ...cardData, cvc: e.target.value })} style={{ width: '100%', padding: '12px' }} />
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '5px' }}>Card Holder Name</label>
                            <input type="text" placeholder="Name as on card" className="luxury-input" value={cardData.name} onChange={(e) => setCardData({ ...cardData, name: e.target.value })} style={{ width: '100%', padding: '12px' }} />
                        </div>
                    </div>
                </div>
            );
        } else if (method === 'upi') {
            return (
                <div className="gateway-form" style={{ padding: '20px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <h3 style={{ marginBottom: '15px', color: '#374151' }}>UPI Payment</h3>
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', border: '1px dashed #c9a45c', display: 'inline-block' }}>
                            {/* Simulated QR Code */}
                            <div style={{ width: '150px', height: '150px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px' }}>
                                QR CODE PREVIEW<br />Scan to Pay
                            </div>
                        </div>
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '10px' }}>Scan QR or enter UPI ID below</p>
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '5px' }}>UPI ID</label>
                        <input type="text" placeholder="username@bank" className="luxury-input" value={upiId} onChange={(e) => setUpiId(e.target.value)} style={{ width: '100%', padding: '12px' }} />
                    </div>
                </div>
            );
        }
        return <p>Processing through browser gateway...</p>;
    };

    return (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div className="luxury-card modal-content" style={{ maxWidth: (step === 'payment' || step === 'gateway') ? '700px' : '500px', width: '100%', background: '#fff', padding: '0' }}>
                <div className="modal-inner" style={{ padding: '30px' }}>
                    {step === 'payment' && (
                        <>
                            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h2>Payment Selection</h2>
                                <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>&times;</button>
                            </div>
                            <div className="modal-body">
                                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 1.5fr', gap: '40px' }}>
                                    <div>
                                        <PaymentSummary
                                            roomPrice={booking.total_amount / (Math.max(1, (new Date(booking.check_out_date) - new Date(booking.check_in_date)) / (1000 * 60 * 60 * 24)))}
                                            numNights={Math.max(1, (new Date(booking.check_out_date) - new Date(booking.check_in_date)) / (1000 * 60 * 60 * 24))}
                                            taxes={12}
                                        />
                                        <div style={{ marginTop: '20px', padding: '15px', background: '#fdf8ee', borderRadius: '12px', border: '1px solid #f3e8d2', fontSize: '13px' }}>
                                            <p style={{ margin: '0 0 5px 0' }}><strong>Booking Reference:</strong> {booking.booking_id}</p>
                                            <p style={{ margin: 0 }}><strong>Stay:</strong> {booking.check_in_date} — {booking.check_out_date}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <PaymentMethodSelector selectedMethod={method} onSelect={setMethod} />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                                <button className="luxury-button-secondary" onClick={onClose}>Cancel</button>
                                <button className="luxury-button" onClick={handleNextStep}>Continue to Gateway</button>
                            </div>
                        </>
                    )}

                    {step === 'gateway' && (
                        <>
                            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                                <h2>Secure Payment Gateway</h2>
                                <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>&times;</button>
                            </div>
                            <div className="modal-body">
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                                    <div>
                                        <div style={{ padding: '20px', border: '2px solid #c9a45c', borderRadius: '15px', background: 'linear-gradient(135deg, #3a2a1a 0%, #7a5c3a 100%)', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                                            <div style={{ position: 'absolute', top: -20, right: -20, width: '100px', height: '100px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}></div>
                                            <p style={{ fontSize: '12px', textTransform: 'uppercase', marginBottom: '20px', opacity: 0.8 }}>Current Selection: {method.replace('_', ' ')}</p>
                                            <h3 style={{ color: '#fff', fontSize: '28px', marginBottom: '5px' }}>${booking.total_amount}</h3>
                                            <p style={{ fontSize: '11px', opacity: 0.7 }}>Inclusive of all taxes and luxury service charges</p>
                                        </div>
                                        <button
                                            onClick={() => setStep('payment')}
                                            style={{ background: 'none', border: 'none', color: '#c9a45c', cursor: 'pointer', marginTop: '15px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}
                                        >
                                            ← Change Payment Method
                                        </button>
                                    </div>
                                    <div>
                                        {renderGateway()}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer" style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                                <button className="luxury-button-secondary" onClick={() => setStep('payment')}>Back</button>
                                <button className="luxury-button" onClick={handleProcessPayment}>Confirm & Pay ${booking.total_amount}</button>
                            </div>
                        </>
                    )}

                    {(step === 'processing' || step === 'status') && (
                        <PaymentStatus
                            status={step === 'processing' ? 'pending' : (status === 'success' ? 'success' : 'failure')}
                            transactionId={transactionId}
                            onRetry={() => setStep('payment')}
                            onViewBookings={onClose}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
