import React from 'react';
import { getPieceSymbol, COLORS } from '../../utils/constants';
import './GamePanel.css';

const GamePanel = ({
    currentPlayer,
    isCheck,
    gameStatus,
    moveHistory,
    capturedPieces,
    isAIThinking,
    onNewGame,
    onUndo,
}) => {
    const formatMove = (move, index) => {
        const { from, to, piece, captured } = move;
        const pieceSymbol = getPieceSymbol(piece);
        const files = 'abcdefgh';
        const fromNotation = `${files[from.col]}${8 - from.row}`;
        const toNotation = `${files[to.col]}${8 - to.row}`;
        const captureSymbol = captured ? 'x' : '-';

        return (
            <span className="move-text">
                {pieceSymbol} {fromNotation}{captureSymbol}{toNotation}
            </span>
        );
    };

    return (
        <div className="game-panel glass">
            {/* Game Mode Badge */}
            <div className="game-mode-badge">
                <span className="mode-icon">🤖</span>
                <span className="mode-text">Player vs AI</span>
            </div>

            {/* Current Player */}
            <div className="panel-section player-section">
                <h3 className="section-title">Current Turn</h3>
                <div className={`player-indicator ${currentPlayer} ${isAIThinking ? 'thinking' : ''}`}>
                    <div className="player-piece">
                        {currentPlayer === COLORS.WHITE ? '♔' : '♚'}
                    </div>
                    <div className="player-info">
                        <span className="player-name">
                            {currentPlayer === COLORS.WHITE ? 'You (White)' : 'AI (Black)'}
                        </span>
                        {isAIThinking && (
                            <span className="thinking-badge">
                                <span className="thinking-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </span>
                                Thinking...
                            </span>
                        )}
                        {isCheck && !isAIThinking && (
                            <span className="check-badge">CHECK!</span>
                        )}
                    </div>
                    <div className="player-glow"></div>
                </div>
            </div>

            {/* Game Controls */}
            <div className="panel-section controls-section">
                <button
                    className="btn-premium"
                    onClick={onNewGame}
                    disabled={isAIThinking}
                >
                    <span className="btn-icon">♟</span>
                    New Game
                </button>
                <button
                    className="btn-secondary"
                    onClick={onUndo}
                    disabled={moveHistory.length === 0 || isAIThinking}
                >
                    <span className="btn-icon">↩</span>
                    Undo Move
                </button>
            </div>

            {/* Captured Pieces */}
            <div className="panel-section captured-section">
                <h3 className="section-title">Captured Pieces</h3>
                <div className="captured-pieces">
                    <div className="captured-row white">
                        <span className="captured-label">White lost:</span>
                        <div className="captured-list">
                            {capturedPieces.white.length > 0 ? (
                                capturedPieces.white.map((piece, i) => (
                                    <span key={i} className="captured-piece">
                                        {getPieceSymbol(piece)}
                                    </span>
                                ))
                            ) : (
                                <span className="no-captures">—</span>
                            )}
                        </div>
                    </div>
                    <div className="captured-row black">
                        <span className="captured-label">Black lost:</span>
                        <div className="captured-list">
                            {capturedPieces.black.length > 0 ? (
                                capturedPieces.black.map((piece, i) => (
                                    <span key={i} className="captured-piece">
                                        {getPieceSymbol(piece)}
                                    </span>
                                ))
                            ) : (
                                <span className="no-captures">—</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Move History */}
            <div className="panel-section history-section">
                <h3 className="section-title">Move History</h3>
                <div className="move-history">
                    {moveHistory.length > 0 ? (
                        <div className="move-list">
                            {moveHistory.map((move, index) => (
                                <div
                                    key={index}
                                    className={`move-item ${index % 2 === 0 ? 'white-move' : 'black-move'}`}
                                >
                                    <span className="move-number">
                                        {Math.floor(index / 2) + 1}{index % 2 === 0 ? '.' : '...'}
                                    </span>
                                    {formatMove(move, index)}
                                    {index % 2 === 1 && <span className="ai-badge">AI</span>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="no-moves">No moves yet. Your turn!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GamePanel;
