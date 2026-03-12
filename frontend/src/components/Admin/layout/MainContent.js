import React from 'react';
import './MainContent.css';

const MainContent = ({ children, isSidebarCollapsed }) => {
    return (
        <main className={`main-content ${isSidebarCollapsed ? 'main-content-collapsed' : ''}`}>
            {children}
        </main>
    );
};

export default MainContent;