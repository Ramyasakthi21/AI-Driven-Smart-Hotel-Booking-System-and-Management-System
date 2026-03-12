import React from 'react';
import './SectionHeader.css';

const SectionHeader = ({ 
    title, 
    subtitle,
    isSidebarCollapsed 
}) => {
    return (
        <header className={`section-header ${isSidebarCollapsed ? 'collapsed' : ''}`}>
            <div className="section-header-content">
                {/* Left side - Title and Subtitle Only */}
                <div className="section-header-left">
                    <div className="section-title">
                        <h1 className="title-text">{title}</h1>
                    </div>
                    {subtitle && (
                        <div className="section-subtitle">
                            {subtitle}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default SectionHeader;