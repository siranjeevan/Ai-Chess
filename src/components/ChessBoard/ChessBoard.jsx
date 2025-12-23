import React from 'react';
import Square from './Square';
import './ChessBoard.css';

const ChessBoard = ({
    board,
    selectedSquare,
    validMoves,
    lastMove,
    onSquareClick,
}) => {
    const isValidMoveSquare = (row, col) => {
        return validMoves.some((move) => move.row === row && move.col === col);
    };

    const isLastMoveSquare = (row, col) => {
        if (!lastMove) return false;
        return (
            (lastMove.from.row === row && lastMove.from.col === col) ||
            (lastMove.to.row === row && lastMove.to.col === col)
        );
    };

    const isSelectedSquare = (row, col) => {
        return selectedSquare?.row === row && selectedSquare?.col === col;
    };

    return (
        <div className="chess-board-wrapper">
            <div className="chess-board-container">
                {/* Decorative glow */}
                <div className="board-glow"></div>

                {/* Main board */}
                <div className="chess-board">
                    {board.map((rowPieces, row) => (
                        <div key={row} className="board-row">
                            {rowPieces.map((piece, col) => (
                                <Square
                                    key={`${row}-${col}`}
                                    row={row}
                                    col={col}
                                    piece={piece}
                                    isSelected={isSelectedSquare(row, col)}
                                    isValidMove={isValidMoveSquare(row, col)}
                                    isLastMove={isLastMoveSquare(row, col)}
                                    onClick={() => onSquareClick(row, col)}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ChessBoard;
