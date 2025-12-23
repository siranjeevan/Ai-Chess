import React from 'react';
import './Layout.css';

const Header = () => {
    return (
        <header className="app-header">
            <div className="header-content">
                <div className="logo-section">
                    <div className="logo-icon">♔</div>
                    <div className="logo-text">
                        <h1 className="app-title gradient-text">Chess AI</h1>
                        <p className="app-subtitle">Luxury Edition</p>
                    </div>
                </div>
                <div className="header-decoration">
                    <div className="decoration-orb"></div>
                    <div className="decoration-orb"></div>
                    <div className="decoration-orb"></div>
                </div>
            </div>
            <div className="header-shimmer"></div>
        </header>
    );
};

export default Header;
