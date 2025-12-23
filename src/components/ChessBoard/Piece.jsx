import React from 'react';
import { getPieceSymbol } from '../../utils/constants';
import './ChessBoard.css';

const Piece = ({ piece, isSelected, onClick }) => {
    if (!piece) return null;

    const symbol = getPieceSymbol(piece);

    return (
        <div
            className={`piece ${piece.color} ${isSelected ? 'selected' : ''}`}
            onClick={onClick}
        >
            <span className="piece-symbol">{symbol}</span>
        </div>
    );
};

export default Piece;
