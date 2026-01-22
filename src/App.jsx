import React, { useState, useEffect } from 'react';
import { ChessBoard } from './components/ChessBoard';
import { GamePanel } from './components/GamePanel';
import { Header } from './components/Layout';
import { AIAvatar } from './components/AIAvatar';
import { ApiKeySetup } from './components/ApiKeySetup';
import useChessGame from './hooks/useChessGame';
import { getModelName, hasApiKey, setApiKey, clearApiKey } from './services/aiService';
import './styles/design-system.css';
import './components/Layout/Layout.css';
import './App.css';

function App() {
  // Check if API key is configured
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState(hasApiKey());

  const {
    board,
    currentPlayer,
    selectedSquare,
    validMoves,
    moveHistory,
    capturedPieces,
    lastMove,
    isCheck,
    gameStatus,
    isAIThinking,
    voiceEnabled,
    lossAnalysis,
    selectSquare,
    undoMove,
    newGame,
    toggleVoice,
  } = useChessGame();

  // Handle API key submission
  const handleApiKeySubmit = (apiKey) => {
    setApiKey(apiKey);
    setIsApiKeyConfigured(true);
  };

  // Handle API key reset (for settings)
  const handleResetApiKey = () => {
    clearApiKey();
    setIsApiKeyConfigured(false);
  };

  // Get AI data from last move if it was AI's move
  const lastAIMove = moveHistory.length > 0
    ? moveHistory.filter(m => m.piece?.color === 'black').slice(-1)[0]
    : null;

  // Check if player lost
  const playerLost = gameStatus === 'checkmate' && currentPlayer === 'white';

  // Get message to display - always show something
  const getAIMessage = () => {
    if (isAIThinking) return "Hmm, let me think about this... 🤔";
    if (playerLost && lossAnalysis?.suggestions?.[0]) {
      return lossAnalysis.suggestions[0];
    }
    if (lastAIMove?.aiTaunt) return lastAIMove.aiTaunt;
    if (lastAIMove?.aiThinking) return lastAIMove.aiThinking;
    if (gameStatus === 'checkmate') return playerLost ? "Good game! Here's what you can improve..." : "Congratulations! You won! 🏆";
    if (gameStatus === 'stalemate') return "It's a draw! Well played! 🤝";
    return "Your move, friend! Let's play! ♟️";
  };

  // Show API Key Setup if not configured
  if (!isApiKeyConfigured) {
    return <ApiKeySetup onApiKeySubmit={handleApiKeySubmit} />;
  }

  return (
    <div className="app">
      <Header onResetApiKey={handleResetApiKey} />
      <main className="app-main">
        <div className="game-container">
          {/* AI Avatar Panel */}
          <div className="ai-panel">
            <AIAvatar
              isThinking={isAIThinking}
              isSpeaking={voiceEnabled && !!lastAIMove?.aiTaunt && !isAIThinking}
              message={getAIMessage()}
              emoji={playerLost ? '🎓' : (lastAIMove?.aiEmoji || (isAIThinking ? '🤔' : '😊'))}
              evaluation={lastAIMove?.aiEvaluation || 'even'}
              modelName={getModelName()}
            />

            {/* Voice Toggle Switch */}
            <button
              className={`voice-toggle ${voiceEnabled ? 'active' : ''}`}
              onClick={toggleVoice}
              aria-label={voiceEnabled ? 'Mute Voice' : 'Enable Voice'}
            >
              <span>{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
            </button>

            {/* AI Tip - show loss analysis suggestions when player loses */}
            {playerLost && lossAnalysis?.suggestions?.length > 0 ? (
              <div className="ai-analysis">
                <div className="analysis-title">📚 Game Analysis</div>
                {lossAnalysis.suggestions.map((suggestion, i) => (
                  <div key={i} className="analysis-item">
                    <span className="analysis-icon">💡</span>
                    <span className="analysis-text">{suggestion}</span>
                  </div>
                ))}
              </div>
            ) : lastAIMove?.aiTip && (
              <div className="ai-tip">
                <span className="tip-icon">💡</span>
                <span className="tip-text">{lastAIMove.aiTip}</span>
              </div>
            )}
          </div>

          <ChessBoard
            board={board}
            selectedSquare={selectedSquare}
            validMoves={validMoves}
            lastMove={lastMove}
            onSquareClick={selectSquare}
          />
          <GamePanel
            currentPlayer={currentPlayer}
            isCheck={isCheck}
            gameStatus={gameStatus}
            moveHistory={moveHistory}
            capturedPieces={capturedPieces}
            isAIThinking={isAIThinking}
            onNewGame={newGame}
            onUndo={undoMove}
          />
        </div>
      </main>
    </div>
  );
}

export default App;

