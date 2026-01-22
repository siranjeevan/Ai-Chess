import React, { useState } from 'react';
import './ApiKeySetup.css';

const ApiKeySetup = ({ onApiKeySubmit }) => {
    const [apiKey, setApiKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!apiKey.trim()) {
            setError('Please enter your API key');
            return;
        }

        if (!apiKey.startsWith('AIza')) {
            setError('Invalid API key format. Gemini API keys start with "AIza"');
            return;
        }

        setIsValidating(true);
        setError('');

        // Validate the API key by testing it
        try {
            const { GoogleGenerativeAI } = await import('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey.trim());
            const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

            const result = await model.generateContent("Say 'Hello'");
            const response = await result.response;

            if (response.text()) {
                // API key is valid, save it and proceed
                localStorage.setItem('gemini_api_key', apiKey.trim());
                onApiKeySubmit(apiKey.trim());
            }
        } catch (err) {
            console.error('API key validation error:', err);
            if (err.message.includes('leaked')) {
                setError('⚠️ This API key was reported as leaked. Please generate a NEW key from Google AI Studio.');
            } else if (err.message.includes('API_KEY_INVALID') || err.message.includes('invalid')) {
                setError('Invalid API key. Please check and try again.');
            } else if (err.message.includes('quota') || err.message.includes('429')) {
                // Key might be valid but rate limited - save it anyway
                localStorage.setItem('gemini_api_key', apiKey.trim());
                onApiKeySubmit(apiKey.trim());
                return;
            } else if (err.message.includes('403')) {
                setError('API key access denied. Please check if your key is valid and not restricted.');
            } else {
                setError(`Error: ${err.message}`);
            }
        } finally {
            setIsValidating(false);
        }
    };

    return (
        <div className="api-setup-overlay">
            <div className="api-setup-container">
                {/* Background decoration */}
                <div className="api-setup-bg-decoration">
                    <div className="floating-piece">♚</div>
                    <div className="floating-piece-2">♛</div>
                    <div className="floating-piece-3">♞</div>
                </div>

                {/* Main content */}
                <div className="api-setup-content">
                    {/* Header */}
                    <div className="api-setup-header">
                        <div className="logo-icon">♟️</div>
                        <h1 className="api-setup-title">Chess AI</h1>
                        <p className="api-setup-subtitle">Play against Gemini AI</p>
                    </div>

                    {/* Instructions Card */}
                    <div className="instructions-card">
                        <div className="instructions-header">
                            <span className="instructions-icon">🔑</span>
                            <h2>Setup Your API Key</h2>
                        </div>
                        <div className="instructions-body">
                            <p className="instructions-desc">
                                To play against the AI, you'll need a free Gemini API key from Google.
                            </p>
                            <div className="instructions-steps">
                                <div className="step">
                                    <span className="step-number">1</span>
                                    <div className="step-content">
                                        <strong>Get your free API key</strong>
                                        <p>Visit Google AI Studio to create your key</p>
                                        <a
                                            href="https://aistudio.google.com/apikey"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="api-link"
                                        >
                                            <span>🔗</span> aistudio.google.com/apikey
                                        </a>
                                    </div>
                                </div>
                                <div className="step">
                                    <span className="step-number">2</span>
                                    <div className="step-content">
                                        <strong>Copy your API key</strong>
                                        <p>Click "Create API Key" and copy the generated key</p>
                                    </div>
                                </div>
                                <div className="step">
                                    <span className="step-number">3</span>
                                    <div className="step-content">
                                        <strong>Paste it below</strong>
                                        <p>Enter your key to start playing!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* API Key Form */}
                    <form className="api-key-form" onSubmit={handleSubmit}>
                        <div className="input-wrapper">
                            <label htmlFor="apiKey">Gemini API Key</label>
                            <div className="input-container">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    id="apiKey"
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="AIza..."
                                    className={error ? 'input-error' : ''}
                                    disabled={isValidating}
                                />
                                <button
                                    type="button"
                                    className="toggle-visibility"
                                    onClick={() => setShowKey(!showKey)}
                                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                                >
                                    {showKey ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {error && <span className="error-message">{error}</span>}
                        </div>

                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={isValidating || !apiKey.trim()}
                        >
                            {isValidating ? (
                                <>
                                    <span className="spinner"></span>
                                    Validating...
                                </>
                            ) : (
                                <>
                                    <span>🚀</span>
                                    Start Playing
                                </>
                            )}
                        </button>
                    </form>

                    {/* Security Note */}
                    <div className="security-note">
                        <span className="security-icon">🔒</span>
                        <p>Your API key is stored locally in your browser and never sent to our servers.</p>
                    </div>

                    {/* Features Preview */}
                    <div className="features-preview">
                        <div className="feature">
                            <span className="feature-icon">🤖</span>
                            <span>AI-Powered Moves</span>
                        </div>
                        <div className="feature">
                            <span className="feature-icon">💡</span>
                            <span>Learning Tips</span>
                        </div>
                        <div className="feature">
                            <span className="feature-icon">🎯</span>
                            <span>Pro Strategies</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApiKeySetup;
