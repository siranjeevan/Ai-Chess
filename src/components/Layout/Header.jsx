import React, { useState, useRef, useEffect } from 'react';
import './Layout.css';

const Header = ({ onResetApiKey }) => {
    const [showSettings, setShowSettings] = useState(false);
    const settingsRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (settingsRef.current && !settingsRef.current.contains(event.target)) {
                setShowSettings(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleResetApiKey = () => {
        if (window.confirm('Are you sure you want to reset your API key? You will need to enter it again.')) {
            onResetApiKey?.();
            setShowSettings(false);
        }
    };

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

                {/* Settings Dropdown */}
                <div className="header-actions" ref={settingsRef}>
                    <button
                        className="settings-btn"
                        onClick={() => setShowSettings(!showSettings)}
                        aria-label="Settings"
                    >
                        ⚙️
                    </button>

                    {showSettings && (
                        <div className="settings-dropdown">
                            <div className="dropdown-header">Settings</div>
                            <button
                                className="dropdown-item"
                                onClick={handleResetApiKey}
                            >
                                <span className="dropdown-icon">🔑</span>
                                <span>Change API Key</span>
                            </button>
                            <a
                                href="https://aistudio.google.com/apikey"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dropdown-item"
                            >
                                <span className="dropdown-icon">🔗</span>
                                <span>Get New API Key</span>
                            </a>
                            <div className="dropdown-divider"></div>
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="dropdown-item"
                            >
                                <span className="dropdown-icon">📖</span>
                                <span>How to Play</span>
                            </a>
                        </div>
                    )}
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

