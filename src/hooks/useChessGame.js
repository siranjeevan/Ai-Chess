import { useState, useCallback, useEffect, useRef } from 'react';
import { INITIAL_BOARD, COLORS, PIECE_TYPES } from '../utils/constants';
import { getValidMoves, cloneBoard, isInCheck, isCheckmate, isStalemate, hasKing } from '../utils/chessLogic';
import { getAIMove } from '../services/aiService';
import {
    speak,
    provideMoveFeeback,
    congratulatePlayer,
    analyzeDefeat,
    giveOpeningTips,
    initVoices,
    resetStats,
    getApiStats
} from '../services/voiceCoach';

// Deep clone initial board to avoid mutation
const createInitialBoard = () => {
    return INITIAL_BOARD.map((row) =>
        row.map((cell) => (cell ? { ...cell } : null))
    );
};

const useChessGame = () => {
    const [board, setBoard] = useState(createInitialBoard);
    const [currentPlayer, setCurrentPlayer] = useState(COLORS.WHITE);
    const [selectedSquare, setSelectedSquare] = useState(null);
    const [validMoves, setValidMoves] = useState([]);
    const [moveHistory, setMoveHistory] = useState([]);
    const [capturedPieces, setCapturedPieces] = useState({ white: [], black: [] });
    const [lastMove, setLastMove] = useState(null);
    const [isCheck, setIsCheck] = useState(false);
    const [gameStatus, setGameStatus] = useState('playing'); // 'playing', 'check', 'checkmate', 'stalemate'
    const [isAIThinking, setIsAIThinking] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const [lossAnalysis, setLossAnalysis] = useState(null); // Stores analysis when player loses

    // Ref to track if AI move is in progress
    const aiMoveInProgress = useRef(false);
    const voiceInitialized = useRef(false);

    // Initialize voices on mount
    useEffect(() => {
        if (!voiceInitialized.current) {
            voiceInitialized.current = true;
            initVoices().then(() => {
                console.log('🔊 Voice coach initialized');
                // Give opening tips after a delay
                setTimeout(() => {
                    if (voiceEnabled) {
                        giveOpeningTips();
                    }
                }, 1500);
            });
            resetStats();
        }
    }, [voiceEnabled]);

    // Get last move notation for AI context
    const getLastMoveNotation = useCallback(() => {
        if (!lastMove) return null;
        const files = 'abcdefgh';
        const from = `${files[lastMove.from.col]}${8 - lastMove.from.row}`;
        const to = `${files[lastMove.to.col]}${8 - lastMove.to.row}`;
        return `${from}${to}`;
    }, [lastMove]);

    // AI move handler
    const makeAIMove = useCallback(async (currentBoard) => {
        if (aiMoveInProgress.current) return;

        aiMoveInProgress.current = true;
        setIsAIThinking(true);

        console.log('AI is thinking...');

        try {
            // Small delay to make it feel more natural
            await new Promise(resolve => setTimeout(resolve, 500));

            const aiResponse = await getAIMove(currentBoard, getValidMoves, getLastMoveNotation());

            if (aiResponse && aiResponse.move) {
                // Extract move and feedback from response
                const { move: aiMove, thinking, taunt, evaluation, tip, emoji } = aiResponse;
                const { from, to } = aiMove;

                const newBoard = cloneBoard(currentBoard);
                const piece = newBoard[from.row][from.col];
                const capturedPiece = newBoard[to.row][to.col];

                // Move the piece
                newBoard[to.row][to.col] = piece;
                newBoard[from.row][from.col] = null;

                // Handle pawn promotion (auto-promote to queen)
                if (piece.type === PIECE_TYPES.PAWN && to.row === 7) {
                    newBoard[to.row][to.col] = { ...piece, type: PIECE_TYPES.QUEEN };
                }

                // Track captured pieces
                if (capturedPiece) {
                    setCapturedPieces((prev) => ({
                        ...prev,
                        [capturedPiece.color]: [...prev[capturedPiece.color], capturedPiece],
                    }));
                }

                // Record move in history with AI feedback
                const move = {
                    from: { row: from.row, col: from.col },
                    to: { row: to.row, col: to.col },
                    piece: { ...piece },
                    captured: capturedPiece ? { ...capturedPiece } : null,
                    boardBefore: currentBoard,
                    aiThinking: thinking,
                    aiTaunt: taunt,
                    aiEvaluation: evaluation,
                    aiTip: tip,
                    aiEmoji: emoji,
                };

                setMoveHistory((prev) => [...prev, move]);
                setLastMove(move);
                setBoard(newBoard);

                // Switch to player's turn
                setCurrentPlayer(COLORS.WHITE);

                // Check game status - checkmate, stalemate, or check
                if (!hasKing(newBoard, COLORS.WHITE)) {
                    // Player's king was captured
                    setGameStatus('checkmate');
                    setIsCheck(false);
                    console.log('🏆 AI WINS - Player king captured');

                    // Analyze the game and explain why player lost
                    if (voiceEnabled) {
                        speak("Good game, friend! Let me explain what happened...", true);
                    }
                    analyzeDefeat(moveHistory, null).then(analysis => {
                        setLossAnalysis(analysis);
                    });

                } else if (isCheckmate(newBoard, COLORS.WHITE)) {
                    // Checkmate!
                    setGameStatus('checkmate');
                    setIsCheck(true);
                    console.log('🏆 AI WINS BY CHECKMATE');

                    // Analyze the game and explain why player lost
                    if (voiceEnabled) {
                        speak("Checkmate! Good game! Let me help you improve...", true);
                    }
                    analyzeDefeat(moveHistory, null).then(analysis => {
                        setLossAnalysis(analysis);
                    });
                } else if (isStalemate(newBoard, COLORS.WHITE)) {
                    // Stalemate - draw
                    setGameStatus('stalemate');
                    setIsCheck(false);
                    if (voiceEnabled) {
                        speak("Stalemate! It's a draw. Well played, friend!", true);
                    }
                    console.log('🤝 DRAW BY STALEMATE');
                } else {
                    // Normal check or playing
                    const inCheck = isInCheck(newBoard, COLORS.WHITE);
                    setIsCheck(inCheck);
                    setGameStatus(inCheck ? 'check' : 'playing');

                    // Speak the AI's taunt
                    if (voiceEnabled && taunt) {
                        speak(taunt, true);
                    }
                }

                console.log('AI move completed:', aiMove.notation);
            } else {
                console.log('AI could not find a valid move');
            }
        } catch (error) {
            console.error('AI move error:', error);
        } finally {
            setIsAIThinking(false);
            aiMoveInProgress.current = false;
        }
    }, [getLastMoveNotation, voiceEnabled]);

    // Effect to trigger AI move when it's black's turn (only if game is playing)
    useEffect(() => {
        const gameEnded = gameStatus === 'checkmate' || gameStatus === 'stalemate';
        if (currentPlayer === COLORS.BLACK && !isAIThinking && !aiMoveInProgress.current && !gameEnded) {
            makeAIMove(board);
        }
    }, [currentPlayer, board, isAIThinking, makeAIMove, gameStatus]);

    // Select a square (only for white/player)
    const selectSquare = useCallback((row, col) => {
        // Don't allow moves if game is over or AI is thinking
        const gameEnded = gameStatus === 'checkmate' || gameStatus === 'stalemate';
        if (isAIThinking || currentPlayer !== COLORS.WHITE || gameEnded) {
            return;
        }

        const piece = board[row][col];

        // If clicking on own piece (white), select it
        if (piece && piece.color === COLORS.WHITE) {
            setSelectedSquare({ row, col });
            const moves = getValidMoves(board, row, col, lastMove);
            setValidMoves(moves);
            return;
        }

        // If a piece is already selected and clicking on valid move
        if (selectedSquare) {
            const isValidTarget = validMoves.some(
                (move) => move.row === row && move.col === col
            );

            if (isValidTarget) {
                movePiece(selectedSquare.row, selectedSquare.col, row, col);
            } else {
                // Clear selection if clicking invalid square
                setSelectedSquare(null);
                setValidMoves([]);
            }
        }
    }, [board, currentPlayer, selectedSquare, validMoves, lastMove, isAIThinking]);

    // Move a piece (player's move)
    const movePiece = useCallback((fromRow, fromCol, toRow, toCol) => {
        const newBoard = cloneBoard(board);
        const piece = newBoard[fromRow][fromCol];
        const capturedPiece = newBoard[toRow][toCol];

        // Handle en passant capture
        const moveInfo = validMoves.find(
            (move) => move.row === toRow && move.col === toCol
        );

        if (moveInfo?.isEnPassant) {
            const capturedPawnRow = piece.color === COLORS.WHITE ? toRow + 1 : toRow - 1;
            const enPassantCaptured = newBoard[capturedPawnRow][toCol];
            newBoard[capturedPawnRow][toCol] = null;

            if (enPassantCaptured) {
                setCapturedPieces((prev) => ({
                    ...prev,
                    [enPassantCaptured.color]: [...prev[enPassantCaptured.color], enPassantCaptured],
                }));
            }
        }

        // Move the piece
        newBoard[toRow][toCol] = piece;
        newBoard[fromRow][fromCol] = null;

        // Handle pawn promotion (auto-promote to queen for now)
        if (piece.type === PIECE_TYPES.PAWN) {
            if ((piece.color === COLORS.WHITE && toRow === 0) ||
                (piece.color === COLORS.BLACK && toRow === 7)) {
                newBoard[toRow][toCol] = { ...piece, type: PIECE_TYPES.QUEEN };
            }
        }

        // Track captured pieces
        if (capturedPiece) {
            setCapturedPieces((prev) => ({
                ...prev,
                [capturedPiece.color]: [...prev[capturedPiece.color], capturedPiece],
            }));
        }

        // Record move in history
        const move = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: { ...piece },
            captured: capturedPiece ? { ...capturedPiece } : null,
            boardBefore: board,
        };

        setMoveHistory((prev) => [...prev, move]);
        setLastMove(move);
        setBoard(newBoard);
        setSelectedSquare(null);
        setValidMoves([]);

        // Switch to AI's turn (Black)
        setCurrentPlayer(COLORS.BLACK);

        // Check game status - checkmate, stalemate, or check
        if (!hasKing(newBoard, COLORS.BLACK)) {
            // AI's king was captured - player wins!
            setGameStatus('checkmate');
            setIsCheck(false);
            if (voiceEnabled) {
                congratulatePlayer('win');
            }
            console.log('🏆 PLAYER WINS - AI king captured');
        } else if (isCheckmate(newBoard, COLORS.BLACK)) {
            // Player checkmated the AI!
            setGameStatus('checkmate');
            setIsCheck(true);
            if (voiceEnabled) {
                congratulatePlayer('win');
            }
            console.log('🏆 PLAYER WINS BY CHECKMATE!');
        } else if (isStalemate(newBoard, COLORS.BLACK)) {
            // Stalemate - draw
            setGameStatus('stalemate');
            setIsCheck(false);
            if (voiceEnabled) {
                speak("Stalemate! It's a draw. Great game, friend!", true);
            }
            console.log('🤝 DRAW BY STALEMATE');
        } else {
            // Normal gameplay - check or playing
            const inCheck = isInCheck(newBoard, COLORS.BLACK);
            setIsCheck(inCheck);
            setGameStatus(inCheck ? 'check' : 'playing');

            // Voice feedback for player's move
            const moveCount = moveHistory.length + 1;
            if (voiceEnabled) {
                if (inCheck) {
                    congratulatePlayer('check');
                } else if (capturedPiece) {
                    speak("Nice capture!", false);
                }
            }
        }

    }, [board, validMoves, voiceEnabled, moveHistory.length]);

    // Undo last move (undo both player and AI move)
    const undoMove = useCallback(() => {
        if (moveHistory.length === 0 || isAIThinking) return;

        // Undo 2 moves if possible (player + AI)
        const movesToUndo = moveHistory.length >= 2 ? 2 : 1;
        const targetIndex = moveHistory.length - movesToUndo;
        const targetMoveRecord = moveHistory[targetIndex];

        setBoard(targetMoveRecord.boardBefore);
        setMoveHistory((prev) => prev.slice(0, targetIndex));
        setLastMove(targetIndex > 0 ? moveHistory[targetIndex - 1] : null);
        setCurrentPlayer(COLORS.WHITE);
        setSelectedSquare(null);
        setValidMoves([]);
        setIsCheck(false);
        setGameStatus('playing');

        // Remove captured pieces from list
        for (let i = moveHistory.length - 1; i >= targetIndex; i--) {
            if (moveHistory[i].captured) {
                setCapturedPieces((prev) => ({
                    ...prev,
                    [moveHistory[i].captured.color]: prev[moveHistory[i].captured.color].slice(0, -1),
                }));
            }
        }
    }, [moveHistory, isAIThinking]);

    // Start new game
    const newGame = useCallback(() => {
        if (isAIThinking) return;

        setBoard(createInitialBoard());
        setCurrentPlayer(COLORS.WHITE);
        setSelectedSquare(null);
        setValidMoves([]);
        setMoveHistory([]);
        setCapturedPieces({ white: [], black: [] });
        setLastMove(null);
        setIsCheck(false);
        setGameStatus('playing');
        aiMoveInProgress.current = false;

        // Reset stats and give opening tips
        resetStats();
        if (voiceEnabled) {
            speak("New game! Good luck!", true);
            setTimeout(() => giveOpeningTips(), 2000);
        }
    }, [isAIThinking, voiceEnabled]);

    // Toggle voice
    const toggleVoice = useCallback(() => {
        setVoiceEnabled(prev => !prev);
    }, []);

    return {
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
        getApiStats,
    };
};

export default useChessGame;
