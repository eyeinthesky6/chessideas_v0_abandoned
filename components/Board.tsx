import React from 'react';
import { Chessboard, PieceDropHandlerArgs, ChessboardOptions } from 'react-chessboard';

interface BoardProps {
  fen: string;
  onPieceDrop?: (args: PieceDropHandlerArgs) => boolean;
  visualState?: 'neutral' | 'correct' | 'incorrect';
  isInteractive?: boolean;
  orientation?: 'white' | 'black';
  readOnly?: boolean;
  onSquareClick?: (square: string) => void;
  selectedSquare?: string | null;
  legalMoves?: string[];
}

const Board: React.FC<BoardProps> = ({
  fen,
  onPieceDrop,
  visualState = 'neutral',
  isInteractive = true,
  orientation = 'white',
  readOnly = false,
  onSquareClick,
  selectedSquare = null,
  legalMoves = []
}) => {
  const getBorderColor = () => {
    switch (visualState) {
      case 'correct': return 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]';
      case 'incorrect': return 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]';
      default: return 'border-slate-700';
    }
  };

  const safePosition = (fen && fen.trim() !== '') ? fen : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // For click-based boards, disable dragging; for drag-and-drop, keep it enabled
  const allowInteraction = !readOnly && isInteractive;

  const chessboardOptions: ChessboardOptions = {
    position: safePosition,
    onPieceDrop: allowInteraction && !onSquareClick ? onPieceDrop : undefined,
    boardOrientation: orientation as 'white' | 'black',
    darkSquareStyle: { backgroundColor: '#334155' },
    lightSquareStyle: { backgroundColor: '#94a3b8' },
    animationDurationInMs: 200,
    allowDragging: allowInteraction && !onSquareClick,
    id: 'chess-board'
  };

  // Map legal moves to highlighted squares
  const highlightedSquares = new Set<string>();
  if (selectedSquare && legalMoves.length > 0) {
    // Highlight squares that can be reached from selected square
    legalMoves.forEach(move => {
      if (move.startsWith(selectedSquare)) {
        highlightedSquares.add(move.substring(2, 4));
      }
    });
  }

  return (
    <div
      className={`w-full max-w-[500px] aspect-square shadow-2xl rounded-lg overflow-hidden border-4 transition-all duration-300 relative ${getBorderColor()}`}
      onClick={(e) => {
        if (!onSquareClick || !allowInteraction) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const fileIndex = Math.floor((x / rect.width) * 8);
        const rankIndexFromTop = Math.floor((y / rect.height) * 8);

        if (fileIndex >= 0 && fileIndex < 8 && rankIndexFromTop >= 0 && rankIndexFromTop < 8) {
          const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
          const file = orientation === 'white' ? files[fileIndex] : files[7 - fileIndex];
          const rank = orientation === 'white' ? 8 - rankIndexFromTop : rankIndexFromTop + 1;
          const square = `${file}${rank}`;
          onSquareClick(square);
        }
      }}
    >
      <Chessboard options={chessboardOptions} />

      {/* Legal moves highlighting (click-based boards) */}
      {onSquareClick && selectedSquare && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from(highlightedSquares).map(square => (
            <div
              key={square}
              className="absolute w-fit h-fit text-cyan-400 flex items-center justify-center"
              style={{
                width: '12.5%',
                height: '12.5%',
                left: `${(((orientation === 'white' ? square.charCodeAt(0) - 97 : 104 - square.charCodeAt(0))) / 8) * 100}%`,
                top: `${(((orientation === 'white' ? 8 - parseInt(square[1]) : parseInt(square[1]) - 1)) / 8) * 100}%`
              }}
            >
              <div className="w-2 h-2 bg-cyan-400 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Overlay for incorrect state */}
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

export default Board; export { Board };
