import React from 'react';
import './AIAvatar.css';

const AIAvatar = ({
    isThinking = false,
    isSpeaking = false,
    message = '',
    emoji = '🤖',
    evaluation = 'even',
    modelName = ''
}) => {
    return (
        <div className="ai-card">
            {/* Header with status indicator */}
            <div className="ai-header">
                <div className={`status-indicator ${isThinking ? 'thinking' : 'ready'}`}>
                    <span className="status-dot"></span>
                    <span className="status-text">
                        {isThinking ? 'Thinking...' : 'Ready'}
                    </span>
                </div>
                <span className="ai-badge">AI</span>
            </div>

            {/* AI Face/Avatar */}
            <div className={`ai-face ${isThinking ? 'is-thinking' : ''} ${isSpeaking ? 'is-speaking' : ''}`}>
                <div className="face-glow"></div>
                <div className="face-circle">
                    <span className="face-emoji">{emoji}</span>
                </div>

                {/* Thinking animation */}
                {isThinking && (
                    <div className="thinking-spinner">
                        <div className="spinner-arc"></div>
                    </div>
                )}
            </div>

            {/* AI Name */}
            <div className="ai-identity">
                <span className="ai-name">Gemini</span>
                <span className="ai-role">Chess Master</span>
            </div>

            {/* Message Display */}
            {message && (
                <div className="ai-speech">
                    <p className="speech-text">{message}</p>
                </div>
            )}

            {/* Evaluation Bar */}
            <div className="eval-container">
                <div className="eval-label">Position</div>
                <div className="eval-bar">
                    <div
                        className={`eval-fill ${evaluation}`}
                        style={{
                            width: evaluation === 'winning' ? '75%' :
                                evaluation === 'losing' ? '25%' : '50%'
                        }}
                    ></div>
                </div>
                <div className="eval-labels">
                    <span>You</span>
                    <span>AI</span>
                </div>
            </div>

            {/* Model Info */}
            {modelName && (
                <div className="model-tag">
                    <span className="model-icon">⚡</span>
                    {modelName}
                </div>
            )}
        </div>
    );
};

export default AIAvatar;
