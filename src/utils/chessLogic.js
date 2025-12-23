import { PIECE_TYPES, COLORS } from './constants';

// Check if position is within board bounds
const isInBounds = (row, col) => {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
};

// Get all valid moves for a piece at a given position
export const getValidMoves = (board, row, col, lastMove = null) => {
    const piece = board[row][col];
    if (!piece) return [];

    switch (piece.type) {
        case PIECE_TYPES.PAWN:
            return getPawnMoves(board, row, col, piece.color, lastMove);
        case PIECE_TYPES.ROOK:
            return getRookMoves(board, row, col, piece.color);
        case PIECE_TYPES.KNIGHT:
            return getKnightMoves(board, row, col, piece.color);
        case PIECE_TYPES.BISHOP:
            return getBishopMoves(board, row, col, piece.color);
        case PIECE_TYPES.QUEEN:
            return getQueenMoves(board, row, col, piece.color);
        case PIECE_TYPES.KING:
            return getKingMoves(board, row, col, piece.color);
        default:
            return [];
    }
};

// Pawn moves
const getPawnMoves = (board, row, col, color, lastMove) => {
    const moves = [];
    const direction = color === COLORS.WHITE ? -1 : 1;
    const startRow = color === COLORS.WHITE ? 6 : 1;

    // Forward one square
    const oneForward = row + direction;
    if (isInBounds(oneForward, col) && !board[oneForward][col]) {
        moves.push({ row: oneForward, col });

        // Forward two squares from starting position
        const twoForward = row + direction * 2;
        if (row === startRow && !board[twoForward][col]) {
            moves.push({ row: twoForward, col });
        }
    }

    // Diagonal captures
    [-1, 1].forEach((offset) => {
        const newCol = col + offset;
        if (isInBounds(oneForward, newCol)) {
            const target = board[oneForward][newCol];
            if (target && target.color !== color) {
                moves.push({ row: oneForward, col: newCol });
            }

            // En passant
            if (lastMove) {
                const { from, to, piece: movedPiece } = lastMove;
                if (
                    movedPiece.type === PIECE_TYPES.PAWN &&
                    Math.abs(from.row - to.row) === 2 &&
                    to.row === row &&
                    to.col === newCol
                ) {
                    moves.push({ row: oneForward, col: newCol, isEnPassant: true });
                }
            }
        }
    });

    return moves;
};

// Rook moves (straight lines)
const getRookMoves = (board, row, col, color) => {
    const moves = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    directions.forEach(([dRow, dCol]) => {
        let newRow = row + dRow;
        let newCol = col + dCol;

        while (isInBounds(newRow, newCol)) {
            const target = board[newRow][newCol];
            if (!target) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
            newRow += dRow;
            newCol += dCol;
        }
    });

    return moves;
};

// Bishop moves (diagonals)
const getBishopMoves = (board, row, col, color) => {
    const moves = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    directions.forEach(([dRow, dCol]) => {
        let newRow = row + dRow;
        let newCol = col + dCol;

        while (isInBounds(newRow, newCol)) {
            const target = board[newRow][newCol];
            if (!target) {
                moves.push({ row: newRow, col: newCol });
            } else {
                if (target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                break;
            }
            newRow += dRow;
            newCol += dCol;
        }
    });

    return moves;
};

// Queen moves (rook + bishop combined)
const getQueenMoves = (board, row, col, color) => {
    return [
        ...getRookMoves(board, row, col, color),
        ...getBishopMoves(board, row, col, color),
    ];
};

// Knight moves (L-shape)
const getKnightMoves = (board, row, col, color) => {
    const moves = [];
    const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
    ];

    offsets.forEach(([dRow, dCol]) => {
        const newRow = row + dRow;
        const newCol = col + dCol;

        if (isInBounds(newRow, newCol)) {
            const target = board[newRow][newCol];
            if (!target || target.color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    });

    return moves;
};

// King moves (one square any direction)
const getKingMoves = (board, row, col, color) => {
    const moves = [];
    const offsets = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1],
    ];

    offsets.forEach(([dRow, dCol]) => {
        const newRow = row + dRow;
        const newCol = col + dCol;

        if (isInBounds(newRow, newCol)) {
            const target = board[newRow][newCol];
            if (!target || target.color !== color) {
                moves.push({ row: newRow, col: newCol });
            }
        }
    });

    return moves;
};

// Check if a move is valid
export const isValidMove = (board, fromRow, fromCol, toRow, toCol, lastMove = null) => {
    const validMoves = getValidMoves(board, fromRow, fromCol, lastMove);
    return validMoves.some((move) => move.row === toRow && move.col === toCol);
};

// Find king position
export const findKing = (board, color) => {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.type === PIECE_TYPES.KING && piece.color === color) {
                return { row, col };
            }
        }
    }
    return null;
};

// Check if a square is attacked by opponent
export const isSquareAttacked = (board, row, col, byColor) => {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece && piece.color === byColor) {
                const moves = getValidMoves(board, r, c);
                if (moves.some((move) => move.row === row && move.col === col)) {
                    return true;
                }
            }
        }
    }
    return false;
};

// Check if king is in check
export const isInCheck = (board, color) => {
    const kingPos = findKing(board, color);
    if (!kingPos) return false;

    const opponentColor = color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
    return isSquareAttacked(board, kingPos.row, kingPos.col, opponentColor);
};

// Deep clone the board
export const cloneBoard = (board) => {
    return board.map((row) =>
        row.map((cell) => (cell ? { ...cell } : null))
    );
};

// Make a move on the board (returns new board)
export const makeMove = (board, fromRow, fromCol, toRow, toCol) => {
    const newBoard = cloneBoard(board);
    const piece = newBoard[fromRow][fromCol];

    newBoard[toRow][toCol] = piece;
    newBoard[fromRow][fromCol] = null;

    return newBoard;
};

// Check if a player has any legal moves
export const hasLegalMoves = (board, color) => {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];
            if (piece && piece.color === color) {
                const moves = getValidMoves(board, row, col);
                // Check if any move doesn't leave king in check
                for (const move of moves) {
                    const testBoard = makeMove(board, row, col, move.row, move.col);
                    if (!isInCheck(testBoard, color)) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
};

// Check if it's checkmate
export const isCheckmate = (board, color) => {
    // Must be in check AND have no legal moves
    if (!isInCheck(board, color)) {
        return false;
    }
    return !hasLegalMoves(board, color);
};

// Check if it's stalemate
export const isStalemate = (board, color) => {
    // Not in check AND have no legal moves
    if (isInCheck(board, color)) {
        return false;
    }
    return !hasLegalMoves(board, color);
};

// Check if king exists on board
export const hasKing = (board, color) => {
    return findKing(board, color) !== null;
};
