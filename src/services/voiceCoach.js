// Voice Coach Service - Provides voice feedback and move analysis
// Uses Web Speech API for text-to-speech

// Track API call statistics
let apiCallCount = 0;
let sessionStartTime = Date.now();

// Voice settings
const VOICE_SETTINGS = {
    rate: 1.0,
    pitch: 1.0,
    volume: 0.8,
    lang: 'en-US'
};

// Get speech synthesis
const getSpeechSynth = () => {
    if ('speechSynthesis' in window) {
        return window.speechSynthesis;
    }
    console.warn('Speech synthesis not supported in this browser');
    return null;
};

// Speak text using Web Speech API
export const speak = (text, priority = false) => {
    const synth = getSpeechSynth();
    if (!synth) return;

    // Cancel current speech if priority
    if (priority) {
        synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = VOICE_SETTINGS.rate;
    utterance.pitch = VOICE_SETTINGS.pitch;
    utterance.volume = VOICE_SETTINGS.volume;
    utterance.lang = VOICE_SETTINGS.lang;

    // Get a nice voice
    const voices = synth.getVoices();
    const preferredVoice = voices.find(v =>
        v.name.includes('Samantha') ||
        v.name.includes('Google') ||
        v.name.includes('Microsoft') ||
        v.lang.startsWith('en')
    );
    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    synth.speak(utterance);
    console.log(`🔊 Voice: "${text}"`);
};

// Increment API call counter
export const incrementApiCalls = () => {
    apiCallCount++;
    console.log(`📊 API Calls this session: ${apiCallCount}`);
    return apiCallCount;
};

// Get API call statistics
export const getApiStats = () => {
    const duration = Math.floor((Date.now() - sessionStartTime) / 1000);
    return {
        totalCalls: apiCallCount,
        sessionDuration: duration,
        callsPerMinute: duration > 0 ? (apiCallCount / (duration / 60)).toFixed(2) : 0
    };
};

// Reset session stats
export const resetStats = () => {
    apiCallCount = 0;
    sessionStartTime = Date.now();
};

// Analyze move quality
const analyzeMoveQuality = (move, board, allValidMoves) => {
    const piece = move.piece;
    const toRow = move.to.row;
    const toCol = move.to.col;

    let score = 0;
    let reasons = [];

    // Center control (d4, d5, e4, e5)
    const centerSquares = [[3, 3], [3, 4], [4, 3], [4, 4]];
    if (centerSquares.some(([r, c]) => r === toRow && c === toCol)) {
        score += 2;
        reasons.push('controls center');
    }

    // Developing pieces (knights and bishops moving out)
    if ((piece.type === 'knight' || piece.type === 'bishop') &&
        move.from.row === (piece.color === 'white' ? 7 : 0)) {
        score += 2;
        reasons.push('develops piece');
    }

    // Capturing is generally good
    if (board[toRow][toCol]) {
        score += 3;
        reasons.push('captures piece');
    }

    // Pawn advance to center
    if (piece.type === 'pawn' && (toCol === 3 || toCol === 4)) {
        score += 1;
        reasons.push('advances central pawn');
    }

    return { score, reasons };
};

// Provide feedback for player's move
export const provideMoveFeeback = (move, board, isCapture, moveNumber) => {
    incrementApiCalls();

    const { score, reasons } = analyzeMoveQuality(move, board, []);
    const files = 'abcdefgh';
    const moveNotation = `${files[move.from.col]}${8 - move.from.row} to ${files[move.to.col]}${8 - move.to.row}`;

    // Opening phase tips (first 10 moves)
    if (moveNumber <= 10) {
        if (score >= 3) {
            const messages = [
                `Excellent move! ${reasons.join(' and ')}.`,
                `Great choice! That ${reasons.join(' and ')}.`,
                `Well played! You ${reasons.join(' and ')}.`,
            ];
            speak(messages[Math.floor(Math.random() * messages.length)]);
            return { quality: 'excellent', score, feedback: reasons };
        } else if (score >= 1) {
            speak(`Good move.`);
            return { quality: 'good', score, feedback: reasons };
        }
    }

    // Capture celebration
    if (isCapture) {
        const captures = [
            "Nice capture!",
            "Well done! You took a piece.",
            "Great! Piece captured.",
        ];
        speak(captures[Math.floor(Math.random() * captures.length)]);
        return { quality: 'capture', score, feedback: ['captured piece'] };
    }

    return { quality: 'normal', score, feedback: reasons };
};

// Congratulate player
export const congratulatePlayer = (reason) => {
    const messages = {
        check: [
            "Check! Great attack!",
            "You put the king in check! Well done!",
            "Check! Keep up the pressure!",
        ],
        win: [
            "Congratulations! You won the game!",
            "Victory! You played excellently!",
            "You defeated the AI! Amazing game!",
        ],
        goodMove: [
            "Brilliant move!",
            "Excellent strategy!",
            "That was a strong move!",
        ]
    };

    const msg = messages[reason] || messages.goodMove;
    speak(msg[Math.floor(Math.random() * msg.length)], true);
};

// Analyze game when player loses
export const analyzeDefeat = async (moveHistory, getGeminiAnalysis) => {
    if (moveHistory.length < 4) {
        speak("Don't worry! That was a quick game. Try to develop your pieces and control the center.");
        return { suggestion: "Focus on piece development and center control." };
    }

    speak("Let me analyze where the game went wrong.", true);

    // Find potential mistakes (simplified analysis)
    const playerMoves = moveHistory.filter((_, i) => i % 2 === 0);
    let analysis = {
        totalMoves: playerMoves.length,
        suggestions: []
    };

    // Check for early queen moves
    const earlyQueenMove = playerMoves.findIndex((m, i) => i < 5 && m.piece.type === 'queen');
    if (earlyQueenMove !== -1) {
        analysis.suggestions.push(`Move ${earlyQueenMove + 1}: Moving the queen too early can lead to losing tempo.`);
    }

    // Check for lack of development
    const piecesDevloped = new Set();
    playerMoves.slice(0, 10).forEach(m => {
        if (m.piece.type !== 'pawn') {
            piecesDevloped.add(`${m.piece.type}-${m.from.col}`);
        }
    });
    if (piecesDevloped.size < 3 && playerMoves.length > 8) {
        analysis.suggestions.push("Try to develop your knights and bishops before attacking.");
    }

    // Get AI analysis if available
    if (getGeminiAnalysis) {
        try {
            const aiAnalysis = await getGeminiAnalysis(moveHistory);
            if (aiAnalysis) {
                analysis.aiSuggestion = aiAnalysis;
            }
        } catch (e) {
            console.log('Could not get AI analysis:', e.message);
        }
    }

    // Provide voice feedback
    if (analysis.suggestions.length > 0) {
        speak(analysis.suggestions[0]);
    } else {
        speak("Good effort! Keep practicing and focus on piece development.");
    }

    return analysis;
};

// Pre-game tips
export const giveOpeningTips = () => {
    const tips = [
        "Remember: Control the center, develop your pieces, and castle early for king safety.",
        "Pro tip: Knights and bishops should come out before the queen.",
        "Focus on developing minor pieces and controlling the center squares.",
    ];
    speak(tips[Math.floor(Math.random() * tips.length)]);
};

// Initialize voices (needed for some browsers)
export const initVoices = () => {
    return new Promise((resolve) => {
        const synth = getSpeechSynth();
        if (!synth) {
            resolve([]);
            return;
        }

        let voices = synth.getVoices();
        if (voices.length > 0) {
            resolve(voices);
            return;
        }

        // Wait for voices to load
        synth.onvoiceschanged = () => {
            voices = synth.getVoices();
            resolve(voices);
        };

        // Timeout fallback
        setTimeout(() => resolve(synth.getVoices()), 1000);
    });
};

export default {
    speak,
    incrementApiCalls,
    getApiStats,
    resetStats,
    provideMoveFeeback,
    congratulatePlayer,
    analyzeDefeat,
    giveOpeningTips,
    initVoices,
};
