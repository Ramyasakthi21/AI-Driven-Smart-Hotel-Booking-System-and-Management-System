import React from 'react';

const ModulePlaceholder = ({ name }) => {
    return (
        <div className="module-placeholder" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '450px',
            padding: '0', /* No padding to allow header-body structure */
            textAlign: 'center',
            background: '#ffffff', /* Pure white */
            border: '1px solid #c9a45c',
            borderRadius: '24px',
            margin: '24px',
            boxShadow: '0 20px 40px rgba(58, 42, 26, 0.1)',
            overflow: 'hidden',
            color: '#3a2a1a'
        }}>
            {/* Header section to match modal */}
            <div style={{
                width: '100%',
                padding: '24px 32px',
                background: '#3a2a1a',
                color: '#c9a45c',
                borderBottom: '2px solid #c9a45c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <h3 style={{
                    margin: 0,
                    color: '#c9a45c',
                    fontSize: '1.25rem',
                    fontWeight: '700',
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase'
                }}>{name} Operations</h3>
            </div>

            <div style={{ padding: '60px 40px', position: 'relative' }}>
                {/* Clean Icon */}
                <div style={{
                    width: '100px',
                    height: '100px',
                    background: '#fcf9f2',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '32px',
                    margin: '0 auto 32px auto',
                    color: '#c9a45c',
                    border: '1px solid rgba(201, 164, 92, 0.3)',
                    boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.02)'
                }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                    </svg>
                </div>

                <div style={{
                    display: 'inline-block',
                    padding: '8px 24px',
                    border: '1px solid #3a2a1a',
                    color: '#3a2a1a',
                    borderRadius: '50px',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '24px',
                    background: '#ffffff'
                }}>
                    Module Under Development
                </div>

                <p style={{
                    color: '#7a5c3a',
                    fontSize: '1.15rem',
                    maxWidth: '550px',
                    lineHeight: '1.7',
                    margin: '0 auto',
                    fontWeight: '500'
                }}>
                    The {name} division is currently undergoing digital transformation to align with the **RD Serenity Hotel** premium service standards.
                </p>

                <div style={{
                    marginTop: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px'
                }}>
                    <div style={{ width: '40px', height: '1px', background: '#c9a45c' }}></div>
                    <span style={{ color: '#c9a45c', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '3px' }}>LUXURY STEWARDSHIP</span>
                    <div style={{ width: '40px', height: '1px', background: '#c9a45c' }}></div>
                </div>
            </div>
        </div>
    );
};

export default ModulePlaceholder;
