# Chess AI - Play Against Gemini

A modern chess game where you play against Google's Gemini AI. Features a beautiful UI with voice coaching and game analysis.

## 🔒 Security

**Your API key is protected:**
- ✅ Stored in `.env` file (never committed to git)
- ✅ `.gitignore` blocks `.env` from version control
- ✅ Only accessed via `import.meta.env` at runtime

## 🚀 Quick Start

1. **Clone and install:**
   ```bash
   npm install
   ```

2. **Configure API key:**
   ```bash
   cp .env.example .env
   # Edit .env and add your Gemini API key
   # Get key at: https://aistudio.google.com/apikey
   ```

3. **Run:**
   ```bash
   npm run dev
   ```

## 🎮 Features

- ♟️ Play as White against Gemini AI (Black)
- 🤖 AI Avatar with thinking animations
- 🔊 Voice coaching and feedback (toggle on/off)
- 📊 Game analysis when you lose
- 💡 Tips to improve your chess
- 🏆 Checkmate detection

## 📁 Project Structure

```
src/
├── components/
│   ├── AIAvatar/      # AI character display
│   ├── ChessBoard/    # Game board UI
│   ├── GamePanel/     # Controls & move history
│   └── Layout/        # Header & layout
├── hooks/
│   └── useChessGame   # Game state management
├── services/
│   ├── aiService      # Gemini API integration
│   └── voiceCoach     # Speech synthesis
├── styles/
│   └── design-system  # CSS variables & animations
└── utils/
    ├── chessLogic     # Move validation
    └── constants      # Piece definitions
```

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_GEMINI_API_KEY` | Your Gemini API key (required) |

## ⚠️ Rate Limits

Free tier: 20 requests/day per model. The app automatically rotates through 4 models to maximize usage (~80 requests/day).

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Requirements](docs/REQUIREMENTS.md) | Functional & non-functional requirements |
| [Architecture](docs/ARCHITECTURE.md) | System design & data flow |
| [API](docs/API.md) | Gemini API integration |
| [Components](docs/COMPONENTS.md) | UI component reference |
| [Setup](docs/SETUP.md) | Installation & troubleshooting |

## 📝 License

MIT
