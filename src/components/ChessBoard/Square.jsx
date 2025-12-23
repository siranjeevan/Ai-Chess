import React from 'react';
import Piece from './Piece';
import { isLightSquare, getSquareNotation } from '../../utils/constants';
import './ChessBoard.css';

const Square = ({
    row,
    col,
    piece,
    isSelected,
    isValidMove,
    isLastMove,
    onClick,
}) => {
    const light = isLightSquare(row, col);
    const notation = getSquareNotation(row, col);

    const classNames = [
        'square',
        light ? 'light' : 'dark',
        isSelected ? 'selected' : '',
        isValidMove ? 'valid-move' : '',
        isLastMove ? 'last-move' : '',
    ].filter(Boolean).join(' ');

    return (
        <div
            className={classNames}
            data-notation={notation}
            onClick={onClick}
        >
            {/* Coordinate labels */}
            {col === 0 && (
                <span className="coord-rank">{8 - row}</span>
            )}
            {row === 7 && (
                <span className="coord-file">{String.fromCharCode(97 + col)}</span>
            )}

            {/* Valid move indicator */}
            {isValidMove && !piece && (
                <div className="move-indicator">
                    <div className="move-dot"></div>
                </div>
            )}

            {/* Capture indicator */}
            {isValidMove && piece && (
                <div className="capture-indicator"></div>
            )}

            {/* Piece */}
            {piece && (
                <Piece
                    piece={piece}
                    isSelected={isSelected}
                />
            )}
        </div>
    );
};

export default Square;
