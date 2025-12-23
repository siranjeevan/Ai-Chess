# API Documentation

## Gemini AI Integration

### Overview
The Chess AI uses Google's Gemini API for intelligent move selection. Each API call returns a JSON response containing the move and additional feedback.

---

## API Configuration

### Environment Variables
```env
VITE_GEMINI_API_KEY=your_api_key_here
```

### Supported Models
| Model | Priority | Free Tier Limit |
|-------|----------|-----------------|
| gemini-2.5-flash | 1 | 20/day |
| gemini-2.0-flash | 2 | 20/day |
| gemini-1.5-flash | 3 | 20/day |
| gemini-1.5-pro | 4 | 20/day |

---

## Request Format

### Prompt Structure
```
You are a friendly chess master AI named "Gemini" playing as Black.

CURRENT BOARD:
8 | wR wN wB wQ wK wB wN wR
7 | wP wP wP wP wP wP wP wP
...
1 | bR bN bB bQ bK bB bN bR
     a  b  c  d  e  f  g  h

YOUR LEGAL MOVES: e7e5, d7d5, g8f6, ...

Friend played: e2e4

Pick your BEST move. Respond with ONLY JSON:
{
  "move": "e7e5",
  "thinking": "Why this is the best move",
  "taunt": "A friendly comment",
  "evaluation": "winning/even/losing",
  "tip": "Helpful tip for player",
  "emoji": "😊"
}
```

---

## Response Format

### JSON Schema
```typescript
interface AIResponse {
  move: string;        // e.g., "e7e5"
  thinking: string;    // Strategic reasoning
  taunt: string;       // Friendly comment
  evaluation: string;  // "winning" | "even" | "losing"
  tip: string;         // Improvement tip
  emoji: string;       // Mood emoji
}
```

### Example Response
```json
{
  "move": "e7e5",
  "thinking": "Controlling the center early",
  "taunt": "Classic opening! Let's have fun!",
  "evaluation": "even",
  "tip": "Try to develop your knights before bishops",
  "emoji": "😊"
}
```

---

## Error Handling

### Rate Limiting (429)
```
Behavior:
1. Mark model as rate-limited for 60s
2. Try next available model
3. Continue rotation until success

Console output:
⏳ Model gemini-2.5-flash rate limited for 60s
⏳ Skipping gemini-2.5-flash (rate limited)
✅ Model 'gemini-2.0-flash' is available!
```

### Fallback Behavior
If all models fail:
- Select first valid move from list
- Return default response with neutral feedback

---

## API Statistics

### Tracking
```javascript
getApiStats() → {
  totalCalls: number,
  sessionDuration: number (seconds),
  callsPerMinute: string
}
```

### Console Logging
```
📊 API Stats - Total Calls: 5, Session: 120s
```

---

## Web Speech API

### Voice Synthesis

#### speak(text, priority)
```javascript
speak("Your move!", false);  // Queue speech
speak("Check!", true);       // Interrupt and speak
```

#### Voice Selection Priority
1. Samantha (macOS)
2. Google UK English Female
3. Google US English
4. Any English voice
5. Default system voice

---

## Rate Limit Strategy

### Free Tier Optimization
```
Total daily requests = 4 models × 20 requests = 80 requests
Average game = ~30 moves × 1 request = 30 requests
Games per day ≈ 2-3 full games
```

### Model Rotation Flow
```
1. Try gemini-2.5-flash
   ↓ 429 error
2. Mark as limited, try gemini-2.0-flash
   ↓ 429 error
3. Mark as limited, try gemini-1.5-flash
   ↓ Success!
4. Cache and use gemini-1.5-flash
```
