# Setup Guide

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Gemini API key

---

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd chess-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure API Key

**Get your API key:**
1. Go to https://aistudio.google.com/apikey
2. Create a new API key
3. Copy the key

**Add to project:**
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open in Browser
```
http://localhost:5173
```

---

## Project Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

---

## Folder Structure

```
chess-ai/
├── docs/                    # Documentation
│   ├── REQUIREMENTS.md     
│   ├── ARCHITECTURE.md     
│   ├── API.md              
│   ├── COMPONENTS.md       
│   └── SETUP.md            
├── public/                  # Static assets
├── src/
│   ├── components/          # React components
│   │   ├── AIAvatar/       
│   │   ├── ChessBoard/     
│   │   ├── GamePanel/      
│   │   └── Layout/         
│   ├── hooks/               # Custom React hooks
│   │   └── useChessGame.js 
│   ├── services/            # Business logic
│   │   ├── aiService.js    
│   │   └── voiceCoach.js   
│   ├── styles/              # Global styles
│   │   └── design-system.css
│   ├── utils/               # Utilities
│   │   ├── chessLogic.js   
│   │   └── constants.js    
│   ├── App.jsx              # Root component
│   ├── App.css             
│   ├── main.jsx             # Entry point
│   └── index.css           
├── .env                     # API key (git ignored)
├── .env.example             # Template
├── .gitignore              
├── package.json            
├── vite.config.js          
└── README.md               
```

---

## Troubleshooting

### API Key Not Working
```
❌ GEMINI API KEY NOT CONFIGURED!
```
**Solution:**
1. Check `.env` file exists
2. Verify key format: `VITE_GEMINI_API_KEY=...`
3. Restart dev server after changing `.env`

### Rate Limit Errors
```
❌ 429 - Quota exceeded
```
**Solution:**
- Wait 60 seconds for model rotation
- Free tier: 20 requests/model/day
- Total: ~80 requests/day with 4 models

### Voice Not Working
**Check:**
1. Browser volume is up
2. Voice toggle is ON
3. Click page first (browser requirement)
4. Console shows: `🔊 Voice selected: ...`

### Moves Not Registering
**Check:**
1. It's your turn (White)
2. Move is valid (green dot shown)
3. AI isn't thinking (no spinner)

---

## Browser Compatibility

| Browser | Supported | Voice |
|---------|-----------|-------|
| Chrome | ✅ | ✅ |
| Firefox | ✅ | ✅ |
| Safari | ✅ | ✅ |
| Edge | ✅ | ✅ |
| Mobile Chrome | ✅ | ⚠️ |
| Mobile Safari | ✅ | ⚠️ |

⚠️ Mobile voice may require user interaction first

---

## Production Build

### Build
```bash
npm run build
```

### Output
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
```

### Deploy
Upload `dist/` folder to any static hosting:
- Vercel
- Netlify
- GitHub Pages
- Firebase Hosting
