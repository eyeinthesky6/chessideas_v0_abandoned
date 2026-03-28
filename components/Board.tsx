import React from 'react';
import { Chessboard, PieceDropHandlerArgs, ChessboardOptions } from 'react-chessboard';

interface BoardProps {
  fen: string;
  onPieceDrop: (args: PieceDropHandlerArgs) => boolean;
  visualState?: 'neutral' | 'correct' | 'incorrect';
  isInteractive?: boolean;
  orientation?: 'white' | 'black';
}

const Board: React.FC<BoardProps> = ({
  fen,
  onPieceDrop,
  visualState = 'neutral',
  isInteractive = true,
  orientation = 'white'
}) => {
  const getBorderColor = () => {
    switch (visualState) {
      case 'correct': return 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]';
      case 'incorrect': return 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]';
      default: return 'border-slate-700';
    }
  };

  const safePosition = (fen && fen.trim() !== '') ? fen : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const chessboardOptions: ChessboardOptions = {
    position: safePosition,
    onPieceDrop: isInteractive ? onPieceDrop : undefined,
    boardOrientation: orientation as 'white' | 'black',
    darkSquareStyle: { backgroundColor: '#334155' },
    lightSquareStyle: { backgroundColor: '#94a3b8' },
    animationDurationInMs: 200,
    allowDragging: isInteractive,
    id: 'chess-board'
  };

  return (
    <div className={`w-full max-w-[500px] aspect-square shadow-2xl rounded-lg overflow-hidden border-4 transition-all duration-300 relative ${getBorderColor()}`}>
      <Chessboard options={chessboardOptions} />

      {/* Overlay for incorrect state - MUST NOT BLOCK CLICKS when hidden */}
      {visualState === 'incorrect' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="bg-red-900/90 text-white px-6 py-2 rounded-full font-bold backdrop-blur-sm animate-bounce shadow-lg">
            Incorrect - Try Again
          </div>
        </div>
      )}
    </div>
  );
};

export default Board;
