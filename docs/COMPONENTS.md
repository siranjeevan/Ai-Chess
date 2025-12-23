# Components Documentation

## UI Component Hierarchy

```
App
├── Header
├── AIAvatar
├── ChessBoard
│   ├── Square (×64)
│   └── Piece
└── GamePanel
```

---

## AIAvatar Component

### Location
`src/components/AIAvatar/AIAvatar.jsx`

### Purpose
Displays the AI character with animations and messages.

### Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| isThinking | boolean | false | Shows thinking animation |
| isSpeaking | boolean | false | Shows speaking animation |
| message | string | '' | Text in speech bubble |
| emoji | string | '🤖' | Avatar emoji face |
| evaluation | string | 'even' | Position evaluation |
| modelName | string | '' | Current Gemini model |

### Visual Elements
```
┌──────────────────────┐
│ ● Ready         [AI] │  Status + Badge
├──────────────────────┤
│         😊           │  Emoji Avatar
│       Gemini         │  Name
│    Chess Master      │  Role
├──────────────────────┤
│  "Nice move!"        │  Speech Bubble
├──────────────────────┤
│  Position            │
│  ████████░░░░░░░░   │  Evaluation Bar
│  You            AI   │
├──────────────────────┤
│  ⚡ gemini-2.5-flash │  Model Tag
└──────────────────────┘
```

---

## ChessBoard Component

### Location
`src/components/ChessBoard/ChessBoard.jsx`

### Purpose
Renders the 8x8 chess board with pieces and handles interactions.

### Props
| Prop | Type | Description |
|------|------|-------------|
| board | array[][] | 8x8 board state |
| selectedSquare | object | Currently selected {row, col} |
| validMoves | array | Valid moves for selected piece |
| lastMove | object | Last move made |
| onSquareClick | function | Click handler |

### Sub-Components

#### Square
```jsx
<Square
  row={0}
  col={0}
  piece={piece}
  isLight={true}
  isSelected={false}
  isValidMove={false}
  isLastMove={false}
  onClick={handleClick}
/>
```

#### Piece
```jsx
<Piece
  type="king"
  color="white"
  isSelected={false}
/>
```

---

## GamePanel Component

### Location
`src/components/GamePanel/GamePanel.jsx`

### Purpose
Displays game information and controls.

### Props
| Prop | Type | Description |
|------|------|-------------|
| currentPlayer | string | 'white' or 'black' |
| isCheck | boolean | King in check |
| gameStatus | string | Game state |
| moveHistory | array | List of moves |
| capturedPieces | object | Captured pieces by color |
| isAIThinking | boolean | AI processing |
| onNewGame | function | Reset game handler |

### Sections
1. **Game Mode Badge**: "Player vs AI"
2. **Current Turn**: Shows whose turn with piece icon
3. **Game Controls**: New Game button
4. **Captured Pieces**: Pieces taken by each side
5. **Move History**: Scrollable move list

---

## Header Component

### Location
`src/components/Layout/Header.jsx`

### Purpose
Application header with branding.

### Elements
- Logo icon (♟)
- App title "Chess AI"
- Subtitle "Powered by Gemini"
- Decorative orbs

---

## Styling

### CSS Files
| Component | CSS File |
|-----------|----------|
| AIAvatar | `AIAvatar.css` |
| ChessBoard | `ChessBoard.css` |
| GamePanel | `GamePanel.css` |
| Layout | `Layout.css` |
| App | `App.css` |
| Design System | `design-system.css` |

### Key CSS Variables
```css
--claude-coral: #d4714a;
--soft-gold: #d4a574;
--cream-white: #faf8f5;
--color-midnight: #0d0d0d;
```

---

## Animation Classes

### Thinking Animation
```css
.is-thinking .face-circle {
  animation: speak-think 0.8s ease-in-out infinite;
}

.thinking-spinner .spinner-arc {
  animation: spin 1s linear infinite;
}
```

### Speaking Animation
```css
.is-speaking .face-circle {
  animation: speak-bounce 0.5s ease-in-out infinite alternate;
}
```

### Piece Selection
```css
.piece.selected {
  animation: float 2s ease-in-out infinite;
}
```
