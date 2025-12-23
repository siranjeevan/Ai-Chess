# Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CHESS AI APP                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│   │  AI Avatar  │    │ Chess Board │    │ Game Panel  │       │
│   │  Component  │    │  Component  │    │  Component  │       │
│   └──────┬──────┘    └──────┬──────┘    └──────┬──────┘       │
│          │                  │                  │               │
│          └──────────────────┼──────────────────┘               │
│                             │                                   │
│                    ┌────────┴────────┐                         │
│                    │  useChessGame   │                         │
│                    │     Hook        │                         │
│                    └────────┬────────┘                         │
│                             │                                   │
│          ┌──────────────────┼──────────────────┐               │
│          │                  │                  │               │
│   ┌──────┴──────┐    ┌──────┴──────┐    ┌──────┴──────┐       │
│   │  aiService  │    │ chessLogic  │    │ voiceCoach  │       │
│   │  (Gemini)   │    │   (Rules)   │    │  (Speech)   │       │
│   └──────┬──────┘    └─────────────┘    └─────────────┘       │
│          │                                                      │
└──────────┼──────────────────────────────────────────────────────┘
           │
           ▼
    ┌─────────────┐
    │ Gemini API  │
    │  (Cloud)    │
    └─────────────┘
```

---

## Component Architecture

### UI Components

#### 1. App.jsx (Root)
- Renders all components
- Manages layout (AI Panel | Board | Game Panel)
- Passes game state from hook to children

#### 2. AIAvatar
- **Purpose**: Display AI character and messages
- **Props**: `isThinking`, `isSpeaking`, `message`, `emoji`, `evaluation`, `modelName`
- **Features**: Status indicator, animated avatar, speech bubble, evaluation bar

#### 3. ChessBoard
- **Purpose**: Render game board and handle piece selection
- **Props**: `board`, `selectedSquare`, `validMoves`, `lastMove`, `onSquareClick`
- **Sub-components**: Square, Piece

#### 4. GamePanel
- **Purpose**: Game controls and info display
- **Props**: `currentPlayer`, `isCheck`, `gameStatus`, `moveHistory`, `capturedPieces`, `isAIThinking`, `onNewGame`

---

## Services Architecture

### 1. aiService.js
```
┌─────────────────────────────────────────┐
│            AI SERVICE                    │
├─────────────────────────────────────────┤
│                                         │
│  getWorkingModel()                      │
│    ├── Try gemini-2.5-flash            │
│    ├── Try gemini-2.0-flash            │
│    ├── Try gemini-1.5-flash            │
│    └── Try gemini-1.5-pro              │
│                                         │
│  getAIMove(board, getValidMoves)        │
│    ├── Get valid moves for Black       │
│    ├── Build prompt with board state   │
│    ├── Request JSON from Gemini        │
│    ├── Parse response                  │
│    └── Return { move, taunt, tip... }  │
│                                         │
│  Rate Limit Handling:                   │
│    ├── Track limited models            │
│    ├── Skip limited models             │
│    └── Auto-rotate to available        │
│                                         │
└─────────────────────────────────────────┘
```

### 2. voiceCoach.js
```
┌─────────────────────────────────────────┐
│          VOICE COACH                     │
├─────────────────────────────────────────┤
│                                         │
│  speak(text, priority)                  │
│    └── Web Speech API                   │
│                                         │
│  provideMoveFeeback(move)               │
│    └── Analyze and speak feedback       │
│                                         │
│  congratulatePlayer(reason)             │
│    └── "Check!" / "You won!"            │
│                                         │
│  analyzeDefeat(moveHistory)             │
│    └── Review moves, give tips          │
│                                         │
│  giveOpeningTips()                      │
│    └── Pre-game advice                  │
│                                         │
└─────────────────────────────────────────┘
```

### 3. chessLogic.js
```
┌─────────────────────────────────────────┐
│          CHESS LOGIC                     │
├─────────────────────────────────────────┤
│                                         │
│  getValidMoves(board, row, col)         │
│    ├── Pawn moves (incl. en passant)   │
│    ├── Rook moves                       │
│    ├── Knight moves                     │
│    ├── Bishop moves                     │
│    ├── Queen moves                      │
│    └── King moves                       │
│                                         │
│  isInCheck(board, color)                │
│  isCheckmate(board, color)              │
│  isStalemate(board, color)              │
│  hasKing(board, color)                  │
│                                         │
└─────────────────────────────────────────┘
```

---

## Data Flow

### Player Move Flow
```
1. Player clicks square
       ↓
2. selectSquare() in useChessGame
       ↓
3. Validate move with getValidMoves()
       ↓
4. Update board state
       ↓
5. Check for checkmate/stalemate
       ↓
6. Switch turn to AI
       ↓
7. Trigger makeAIMove()
```

### AI Move Flow
```
1. makeAIMove() triggered
       ↓
2. Set isAIThinking = true
       ↓
3. Call getAIMove(board)
       ↓
4. Gemini API returns JSON:
   { move, thinking, taunt, tip, emoji }
       ↓
5. Execute move on board
       ↓
6. Store AI feedback in move history
       ↓
7. Speak taunt via voiceCoach
       ↓
8. Check for checkmate/stalemate
       ↓
9. Switch turn to Player
```

---

## State Management

### useChessGame Hook State
```javascript
{
  board: [[piece, ...], ...],     // 8x8 board
  currentPlayer: 'white'|'black',
  selectedSquare: {row, col},
  validMoves: [{row, col}, ...],
  moveHistory: [move, ...],
  capturedPieces: {white: [], black: []},
  lastMove: move,
  isCheck: boolean,
  gameStatus: 'playing'|'check'|'checkmate'|'stalemate',
  isAIThinking: boolean,
  voiceEnabled: boolean,
  lossAnalysis: {suggestions: []},
}
```

### Move Object Structure
```javascript
{
  from: {row, col},
  to: {row, col},
  piece: {type, color},
  captured: piece|null,
  boardBefore: board,
  aiThinking: string,    // AI moves only
  aiTaunt: string,
  aiEvaluation: string,
  aiTip: string,
  aiEmoji: string,
}
```
