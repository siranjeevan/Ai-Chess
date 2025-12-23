// Voice Coach Service - Text-to-Speech
// Uses Web Speech API with robust initialization

// ============================================
// VOICE STATE
// ============================================
let apiCallCount = 0;
let sessionStartTime = Date.now();
let voicesReady = false;
let speechQueue = [];

// ============================================
// SPEECH SYNTHESIS - ROBUST VERSION
// ============================================

// Check if speech is supported
const isSpeechSupported = () => {
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
};

// Force unlock audio on user interaction (needed for some browsers)
const unlockAudio = () => {
    if (!isSpeechSupported()) return;

    const synth = window.speechSynthesis;
    const unlock = new SpeechSynthesisUtterance('');
    unlock.volume = 0;
    synth.speak(unlock);
    console.log('🔓 Audio unlocked');
};

// Initialize on first user click
if (typeof document !== 'undefined') {
    document.addEventListener('click', unlockAudio, { once: true });
}

// Speak text - MAIN FUNCTION
export const speak = (text, priority = false) => {
    if (!isSpeechSupported()) {
        console.error('❌ Speech not supported in this browser');
        return;
    }

    if (!text || text.trim() === '') return;

    const synth = window.speechSynthesis;

    // Cancel if priority or speaking for too long
    if (priority || synth.speaking) {
        synth.cancel();
    }

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'en-US';

    // Try to get a good voice
    const voices = synth.getVoices();
    if (voices.length > 0) {
        const goodVoice = voices.find(v =>
            v.name.includes('Samantha') ||
            v.name.includes('Google') ||
            v.name.includes('Microsoft')
        ) || voices.find(v => v.lang.startsWith('en')) || voices[0];

        if (goodVoice) {
            utterance.voice = goodVoice;
        }
    }

    // Event handlers
    utterance.onstart = () => {
        console.log(`🔊 Speaking: "${text.substring(0, 50)}..."`);
    };

    utterance.onend = () => {
        console.log('✅ Speech complete');
    };

    utterance.onerror = (event) => {
        console.error('❌ Speech error:', event.error);
        // Retry once on error
        if (event.error === 'interrupted' || event.error === 'canceled') {
            setTimeout(() => {
                window.speechSynthesis.speak(utterance);
            }, 100);
        }
    };

    // Chrome bug fix: resume if paused
    if (synth.paused) {
        synth.resume();
    }

    // Speak!
    synth.speak(utterance);

    // Chrome bug: speech can get stuck, force resume
    setTimeout(() => {
        if (synth.paused) {
            synth.resume();
        }
    }, 100);
};

// ============================================
// API STATISTICS
// ============================================

export const incrementApiCalls = () => {
    apiCallCount++;
    return apiCallCount;
};

export const getApiStats = () => {
    const duration = Math.floor((Date.now() - sessionStartTime) / 1000);
    return {
        totalCalls: apiCallCount,
        sessionDuration: duration,
        callsPerMinute: duration > 0 ? (apiCallCount / (duration / 60)).toFixed(2) : 0
    };
};

export const resetStats = () => {
    apiCallCount = 0;
    sessionStartTime = Date.now();
};

// ============================================
// MOVE FEEDBACK
// ============================================

export const provideMoveFeeback = (move, board, isCapture, moveNumber) => {
    if (isCapture) {
        speak("Nice capture!");
        return { quality: 'capture' };
    }

    // Center control check
    const toRow = move.to.row;
    const toCol = move.to.col;
    const centerSquares = [[3, 3], [3, 4], [4, 3], [4, 4]];

    if (centerSquares.some(([r, c]) => r === toRow && c === toCol)) {
        speak("Good center control!");
        return { quality: 'excellent' };
    }

    return { quality: 'normal' };
};

// ============================================
// PLAYER CONGRATULATIONS
// ============================================

export const congratulatePlayer = (reason) => {
    const messages = {
        check: ["Check! Great attack!", "You put the king in check!", "Check!"],
        win: ["Congratulations! You won!", "Victory!", "You defeated the AI!"],
        goodMove: ["Brilliant!", "Great move!"]
    };

    const msg = messages[reason] || messages.goodMove;
    speak(msg[Math.floor(Math.random() * msg.length)], true);
};

// ============================================
// GAME ANALYSIS
// ============================================

export const analyzeDefeat = async (moveHistory) => {
    if (moveHistory.length < 4) {
        speak("Keep practicing! Focus on development.");
        return { suggestions: ["Focus on piece development."] };
    }

    speak("Good game! Here's a tip:", true);

    let suggestions = [];

    // Check for early queen
    const playerMoves = moveHistory.filter((_, i) => i % 2 === 0);
    const earlyQueen = playerMoves.findIndex((m, i) => i < 5 && m.piece?.type === 'queen');

    if (earlyQueen !== -1) {
        suggestions.push("Avoid moving the queen too early.");
    } else {
        suggestions.push("Focus on controlling the center.");
    }

    // Speak tip after short delay
    setTimeout(() => {
        if (suggestions[0]) speak(suggestions[0]);
    }, 1500);

    return { suggestions };
};

// ============================================
// OPENING TIPS
// ============================================

export const giveOpeningTips = () => {
    const tips = [
        "Control the center!",
        "Develop your pieces first.",
        "Castle early for safety."
    ];
    speak(tips[Math.floor(Math.random() * tips.length)]);
};

// ============================================
// VOICE INITIALIZATION
// ============================================

export const initVoices = () => {
    return new Promise((resolve) => {
        if (!isSpeechSupported()) {
            console.warn('❌ Speech synthesis not supported');
            resolve([]);
            return;
        }

        const synth = window.speechSynthesis;

        // Get voices
        let voices = synth.getVoices();

        if (voices.length > 0) {
            voicesReady = true;
            console.log(`🔊 ${voices.length} voices ready`);
            resolve(voices);
            return;
        }

        // Wait for voices to load (Chrome)
        synth.onvoiceschanged = () => {
            voices = synth.getVoices();
            voicesReady = true;
            console.log(`🔊 ${voices.length} voices loaded`);
            resolve(voices);
        };

        // Timeout fallback
        setTimeout(() => {
            voices = synth.getVoices();
            if (voices.length > 0) {
                voicesReady = true;
                console.log(`🔊 ${voices.length} voices (timeout)`);
            }
            resolve(voices);
        }, 2000);
    });
};

// ============================================
// TEST VOICE (Debug helper)
// ============================================

export const testVoice = () => {
    console.log('🧪 Testing voice...');
    speak("Hello! Voice is working.", true);
};

// Make test available globally for debugging
if (typeof window !== 'undefined') {
    window.testVoice = testVoice;
}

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
    testVoice,
};
