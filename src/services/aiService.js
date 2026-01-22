// AI Service for Chess - Uses Google Generative AI SDK
// Optimized: Single API call returns move + feedback in JSON format
// Security: API key loaded from localStorage (user provides on first use)

import { GoogleGenerativeAI } from '@google/generative-ai';
import { incrementApiCalls, getApiStats } from './voiceCoach';

// Get API key from localStorage (user provides on first use)
const getApiKey = () => {
    return localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY;
};

// Set API key to localStorage
export const setApiKey = (key) => {
    localStorage.setItem('gemini_api_key', key);
    // Clear cached model to use new key
    clearModelCache();
    // Reinitialize genAI
    initializeGenAI();
};

// Check if API key is configured
export const hasApiKey = () => {
    const key = getApiKey();
    return key && key !== 'your_gemini_api_key_here';
};

// Clear API key (for logout/reset)
export const clearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    clearModelCache();
};

let genAI = null;

// Initialize GenAI with current API key
const initializeGenAI = () => {
    const apiKey = getApiKey();
    if (apiKey && apiKey !== 'your_gemini_api_key_here') {
        genAI = new GoogleGenerativeAI(apiKey);
    } else {
        genAI = null;
    }
};

// Initialize on module load
initializeGenAI();

// Model to use - gemini-2.5-flash only
export const MODEL_CANDIDATES = [
    "gemini-2.5-flash",
];

// Track rate-limited models
const rateLimitedModels = new Map(); // modelName -> retryAfterTime

// Cache for working model
let workingModel = null;
let workingModelName = null;

// Check if model is rate limited
const isModelRateLimited = (modelName) => {
    const retryTime = rateLimitedModels.get(modelName);
    if (!retryTime) return false;
    if (Date.now() > retryTime) {
        rateLimitedModels.delete(modelName);
        return false;
    }
    return true;
};

// Mark model as rate limited
const markRateLimited = (modelName, retryAfterSeconds = 60) => {
    rateLimitedModels.set(modelName, Date.now() + (retryAfterSeconds * 1000));
    console.log(`⏳ Model ${modelName} rate limited for ${retryAfterSeconds}s`);
};

// Clear cached model (force re-selection)
export const clearModelCache = () => {
    workingModel = null;
    workingModelName = null;
};

// Get working model by trying candidates (skips rate-limited ones)
export async function getWorkingModel(candidates = MODEL_CANDIDATES) {
    // Check if cached model is still valid
    if (workingModel && !isModelRateLimited(workingModelName)) {
        console.log(`🤖 Using cached model: ${workingModelName}`);
        return workingModel;
    }

    // Clear cache if current model is rate limited
    if (workingModel && isModelRateLimited(workingModelName)) {
        console.log(`⚠️ Cached model ${workingModelName} is rate limited, finding alternative...`);
        workingModel = null;
        workingModelName = null;
    }

    console.log('═══════════════════════════════════════════════════');
    console.log('🔍 FINDING WORKING MODEL...');
    console.log('═══════════════════════════════════════════════════');

    let lastException = null;

    for (const modelName of candidates) {
        // Skip rate-limited models
        if (isModelRateLimited(modelName)) {
            console.log(`   ⏳ Skipping ${modelName} (rate limited)`);
            continue;
        }

        console.log(`   Trying model: ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Say 'ok'");
            const response = await result.response;

            if (response.text()) {
                console.log(`   ✅ Model '${modelName}' is available!`);
                console.log('═══════════════════════════════════════════════════');
                console.log(`🤖 SELECTED MODEL: ${modelName}`);
                console.log('═══════════════════════════════════════════════════');
                workingModel = model;
                workingModelName = modelName;
                return model;
            }
        } catch (e) {
            console.log(`   ❌ Failed to use model '${modelName}': ${e.message}`);
            // Check for rate limit error (429)
            if (e.message.includes('429') || e.message.includes('quota')) {
                markRateLimited(modelName, 60);
            }
            lastException = e;
        }
    }

    throw new Error(`All models are rate limited or unavailable. Please wait a minute and try again.`);
}

// Convert board state to a readable format for Gemini
const boardToString = (board) => {
    const files = 'abcdefgh';
    let boardStr = '';

    for (let row = 0; row < 8; row++) {
        const rank = 8 - row;
        boardStr += `${rank} |`;
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece) {
                const colorPrefix = piece.color === 'white' ? 'w' : 'b';
                const pieceChar = piece.type.charAt(0).toUpperCase();
                boardStr += ` ${colorPrefix}${pieceChar === 'K' && piece.type === 'knight' ? 'N' : pieceChar}`;
            } else {
                boardStr += ' --';
            }
        }
        boardStr += '\n';
    }
    boardStr += '   ';
    for (let i = 0; i < 8; i++) {
        boardStr += `  ${files[i]}`;
    }

    return boardStr;
};

// Get all possible moves for black pieces
const getAllBlackMoves = (board, getValidMoves) => {
    const moves = [];
    const files = 'abcdefgh';

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.color === 'black') {
                const validMoves = getValidMoves(board, row, col);
                validMoves.forEach(move => {
                    const fromNotation = `${files[col]}${8 - row}`;
                    const toNotation = `${files[move.col]}${8 - move.row}`;
                    moves.push({
                        from: { row, col },
                        to: { row: move.row, col: move.col },
                        notation: `${fromNotation}${toNotation}`,
                        piece: piece
                    });
                });
            }
        }
    }

    return moves;
};

// Parse AI JSON response
const parseAIResponse = (responseText, validMoves) => {
    try {
        // Try to extract JSON from the response
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const data = JSON.parse(jsonMatch[0]);

            // Find the matching valid move
            const moveNotation = data.move?.toLowerCase().replace(/\s|-|to/g, '');
            const foundMove = validMoves.find(m => m.notation === moveNotation);

            if (foundMove) {
                return {
                    move: foundMove,
                    thinking: data.thinking || '',
                    taunt: data.taunt || '',
                    evaluation: data.evaluation || 'even',
                    tip: data.tip || '',
                    emoji: data.emoji || '♟️'
                };
            }
        }
    } catch (e) {
        console.log('JSON parse error, trying fallback:', e.message);
    }

    // Fallback: try to find move in plain text
    const movePattern = /([a-h][1-8])\s*[-to\s]*\s*([a-h][1-8])/i;
    const match = responseText.match(movePattern);
    if (match) {
        const moveNotation = `${match[1].toLowerCase()}${match[2].toLowerCase()}`;
        const foundMove = validMoves.find(m => m.notation === moveNotation);
        if (foundMove) {
            return {
                move: foundMove,
                thinking: 'Calculating best move...',
                taunt: '',
                evaluation: 'even',
                tip: '',
                emoji: '♟️'
            };
        }
    }

    return null;
};

// Main function to get AI move - OPTIMIZED: Single call returns move + all feedback
export const getAIMove = async (board, getValidMoves, lastMove = null, retryCount = 0) => {
    const maxRetries = 3;

    // Get all valid moves for black
    const validMoves = getAllBlackMoves(board, getValidMoves);

    if (validMoves.length === 0) {
        console.log('❌ No valid moves available for AI');
        return null;
    }

    console.log('');
    console.log('🧠 AI IS THINKING...');
    console.log('');

    try {
        // Get working model
        const model = await getWorkingModel();

        // Create prompt for Gemini - Request JSON response with move + feedback
        const boardStr = boardToString(board);
        const movesStr = validMoves.map(m => m.notation).join(', ');

        const prompt = `You are a friendly chess master AI named "Gemini" playing as Black. You're a pro player helping your friend improve at chess.

CURRENT BOARD:
${boardStr}

YOUR LEGAL MOVES: ${movesStr}

${lastMove ? `Friend played: ${lastMove}` : 'Your friend is waiting for your opening move.'}

Pick your BEST move as a pro player. Respond with ONLY a JSON object:
{
  "move": "e7e5",
  "thinking": "Why this is the best move (1 short sentence)",
  "taunt": "A friendly, encouraging comment to your friend (be nice!)",
  "evaluation": "winning/even/losing",
  "tip": "One helpful tip for your friend to improve their game",
  "emoji": "A fun emoji matching your mood"
}

IMPORTANT RULES:
- You are a PRO PLAYER - choose the STRONGEST move
- "move" must be exactly from the legal moves list
- Be friendly and supportive, never mean
- Give genuinely helpful tips to help them learn
- Keep messages short and clear`;

        console.log('📤 Sending optimized request to Gemini...');
        incrementApiCalls();
        const stats = getApiStats();
        console.log(`📊 API Stats - Total Calls: ${stats.totalCalls}, Session: ${stats.sessionDuration}s`);

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log('📥 Received response from Gemini');

        const aiResponse = parseAIResponse(text, validMoves);

        if (aiResponse?.move) {
            console.log('═══════════════════════════════════════════════════');
            console.log(`♟️ AI MOVE: ${aiResponse.move.notation}`);
            console.log(`💭 Thinking: ${aiResponse.thinking}`);
            console.log(`😈 Taunt: ${aiResponse.taunt}`);
            console.log(`📊 Evaluation: ${aiResponse.evaluation}`);
            if (aiResponse.tip) console.log(`💡 Tip: ${aiResponse.tip}`);
            console.log('═══════════════════════════════════════════════════');
            return aiResponse;
        }

        // If parsing failed, retry
        if (retryCount < maxRetries) {
            console.log(`🔄 Retrying AI request (attempt ${retryCount + 1}/${maxRetries})...`);
            return getAIMove(board, getValidMoves, lastMove, retryCount + 1);
        }

        // Fallback to first valid move
        console.log('⚠️ AI could not pick a move, selecting first valid move');
        return {
            move: validMoves[0],
            thinking: 'Making a safe move.',
            taunt: 'Your turn!',
            evaluation: 'even',
            tip: '',
            emoji: '♟️'
        };

    } catch (error) {
        console.error('❌ AI Error:', error.message);

        if (retryCount < maxRetries) {
            console.log(`🔄 Retrying (attempt ${retryCount + 1}/${maxRetries})...`);
            return getAIMove(board, getValidMoves, lastMove, retryCount + 1);
        }

        console.log('⚠️ All attempts failed, selecting first valid move');
        return {
            move: validMoves[0],
            thinking: 'Making a move.',
            taunt: '',
            evaluation: 'even',
            tip: '',
            emoji: '♟️'
        };
    }
};

// Get current model name
export const getModelName = () => workingModelName || 'Not initialized';

export default {
    getAIMove,
    getWorkingModel,
    getModelName,
    MODEL_CANDIDATES,
    hasApiKey,
    setApiKey,
    clearApiKey,
};
