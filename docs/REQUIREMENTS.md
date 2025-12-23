# Requirements Documentation

## Overview
Chess AI is a web-based chess game where players play as White against a Gemini AI opponent playing as Black.

---

## Functional Requirements

### FR-1: Chess Game
| ID | Requirement | Status |
|----|-------------|--------|
| FR-1.1 | Display 8x8 chess board with standard layout | ✅ |
| FR-1.2 | Allow player to move White pieces only | ✅ |
| FR-1.3 | Highlight valid moves when piece is selected | ✅ |
| FR-1.4 | Validate all moves according to chess rules | ✅ |
| FR-1.5 | Track and display captured pieces | ✅ |
| FR-1.6 | Detect check, checkmate, and stalemate | ✅ |
| FR-1.7 | End game when checkmate/stalemate occurs | ✅ |

### FR-2: AI Opponent
| ID | Requirement | Status |
|----|-------------|--------|
| FR-2.1 | AI plays as Black automatically | ✅ |
| FR-2.2 | AI uses Gemini API for move selection | ✅ |
| FR-2.3 | AI returns move + feedback in single API call | ✅ |
| FR-2.4 | Show thinking animation while AI processes | ✅ |
| FR-2.5 | Fallback to valid move if API fails | ✅ |
| FR-2.6 | Handle rate limits with model rotation | ✅ |

### FR-3: AI Voice Coach
| ID | Requirement | Status |
|----|-------------|--------|
| FR-3.1 | Text-to-speech feedback using Web Speech API | ✅ |
| FR-3.2 | Voice on/off toggle control | ✅ |
| FR-3.3 | AI speaks taunts/comments after moves | ✅ |
| FR-3.4 | Congratulate player on check/win | ✅ |
| FR-3.5 | Analyze and explain when player loses | ✅ |
| FR-3.6 | Opening game tips | ✅ |

### FR-4: AI Avatar
| ID | Requirement | Status |
|----|-------------|--------|
| FR-4.1 | Visual AI character display | ✅ |
| FR-4.2 | Thinking animation when processing | ✅ |
| FR-4.3 | Display AI messages in speech bubble | ✅ |
| FR-4.4 | Show game evaluation (winning/even/losing) | ✅ |
| FR-4.5 | Display current model name | ✅ |

### FR-5: Game Controls
| ID | Requirement | Status |
|----|-------------|--------|
| FR-5.1 | New Game button to reset | ✅ |
| FR-5.2 | Move history display | ✅ |
| FR-5.3 | Current turn indicator | ✅ |
| FR-5.4 | Check status display | ✅ |

---

## Non-Functional Requirements

### NFR-1: Security
| ID | Requirement | Status |
|----|-------------|--------|
| NFR-1.1 | API key stored in .env file only | ✅ |
| NFR-1.2 | .env excluded from git via .gitignore | ✅ |
| NFR-1.3 | No hardcoded credentials in source | ✅ |
| NFR-1.4 | API key validation on startup | ✅ |

### NFR-2: Performance
| ID | Requirement | Status |
|----|-------------|--------|
| NFR-2.1 | AI response < 5 seconds | ✅ |
| NFR-2.2 | Smooth animations at 60fps | ✅ |
| NFR-2.3 | Single API call per AI move | ✅ |

### NFR-3: Usability
| ID | Requirement | Status |
|----|-------------|--------|
| NFR-3.1 | Responsive design for mobile/tablet | ✅ |
| NFR-3.2 | Clear visual feedback for moves | ✅ |
| NFR-3.3 | Intuitive piece selection | ✅ |

### NFR-4: Reliability
| ID | Requirement | Status |
|----|-------------|--------|
| NFR-4.1 | Handle API errors gracefully | ✅ |
| NFR-4.2 | Retry on failure (max 3 attempts) | ✅ |
| NFR-4.3 | Model rotation on rate limits | ✅ |

---

## Technical Requirements

### Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| React | ^18.x | UI Framework |
| Vite | ^6.x | Build Tool |
| @google/generative-ai | ^0.x | Gemini API SDK |

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### APIs Used
- Google Gemini API (AI moves)
- Web Speech API (voice feedback)
