// Chess piece unicode symbols
export const PIECES = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙',
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟',
  },
};

// Piece types
export const PIECE_TYPES = {
  KING: 'king',
  QUEEN: 'queen',
  ROOK: 'rook',
  BISHOP: 'bishop',
  KNIGHT: 'knight',
  PAWN: 'pawn',
};

// Player colors
export const COLORS = {
  WHITE: 'white',
  BLACK: 'black',
};

// Initial board setup
// null = empty square
// { type, color } = piece
export const INITIAL_BOARD = [
  // Row 0 (Black's back rank - top of board)
  [
    { type: PIECE_TYPES.ROOK, color: COLORS.BLACK },
    { type: PIECE_TYPES.KNIGHT, color: COLORS.BLACK },
    { type: PIECE_TYPES.BISHOP, color: COLORS.BLACK },
    { type: PIECE_TYPES.QUEEN, color: COLORS.BLACK },
    { type: PIECE_TYPES.KING, color: COLORS.BLACK },
    { type: PIECE_TYPES.BISHOP, color: COLORS.BLACK },
    { type: PIECE_TYPES.KNIGHT, color: COLORS.BLACK },
    { type: PIECE_TYPES.ROOK, color: COLORS.BLACK },
  ],
  // Row 1 (Black's pawns)
  Array(8).fill(null).map(() => ({ type: PIECE_TYPES.PAWN, color: COLORS.BLACK })),
  // Rows 2-5 (Empty)
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  // Row 6 (White's pawns)
  Array(8).fill(null).map(() => ({ type: PIECE_TYPES.PAWN, color: COLORS.WHITE })),
  // Row 7 (White's back rank - bottom of board)
  [
    { type: PIECE_TYPES.ROOK, color: COLORS.WHITE },
    { type: PIECE_TYPES.KNIGHT, color: COLORS.WHITE },
    { type: PIECE_TYPES.BISHOP, color: COLORS.WHITE },
    { type: PIECE_TYPES.QUEEN, color: COLORS.WHITE },
    { type: PIECE_TYPES.KING, color: COLORS.WHITE },
    { type: PIECE_TYPES.BISHOP, color: COLORS.WHITE },
    { type: PIECE_TYPES.KNIGHT, color: COLORS.WHITE },
    { type: PIECE_TYPES.ROOK, color: COLORS.WHITE },
  ],
];

// File letters (columns)
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

// Rank numbers (rows) - displayed bottom to top
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

// Get algebraic notation for a square
export const getSquareNotation = (row, col) => {
  return `${FILES[col]}${RANKS[row]}`;
};

// Check if a square is light or dark
export const isLightSquare = (row, col) => {
  return (row + col) % 2 === 0;
};

// Get piece symbol for display
export const getPieceSymbol = (piece) => {
  if (!piece) return null;
  return PIECES[piece.color][piece.type];
};
